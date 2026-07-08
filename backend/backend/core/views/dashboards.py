from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import ApplicationSerializer
from ..models import College, User, CollegeProfile, SelfAssessment, AnnualActionPlan, CollegeDocument, Application, ActionPlanBenchmark
from .permissions import (
	IsAdminRole,
	IsPrincipalRole,
	IsMentorRole,
	_get_institution_college,
	_institution_queryset,
	_same_institution,
	_get_application_polymorphic,
	sync_application_completion,
	evaluate_criterion,
	get_current_academic_year,
)


class CollegeDashboardAPIView(APIView):
	"""
	GET /api/dashboard/college/
	Aggregated dashboard data for the authenticated principal.
	Auto-creates the Application record if it doesn't exist.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def get(self, request):
		user = request.user
		institution_college = _get_institution_college(user)
		app = Application.objects.filter(college_user__college=institution_college).first() if institution_college else None
		if not app:
			app = Application.objects.filter(college_user=user).first()
		if not app:
			return error_response('Application record not found.', status_code=status.HTTP_404_NOT_FOUND)

		# Collect real form data
		profile = _institution_queryset(CollegeProfile, user).first()
		assessment = _institution_queryset(SelfAssessment, user).first()
		action_plan = _institution_queryset(AnnualActionPlan, user).first()
		docs = _institution_queryset(CollegeDocument, user).filter(is_active=True)

		app_data = ApplicationSerializer(app).data
		app_data['profile_id'] = profile.id if profile else None
		app_data['profile_status'] = profile.status if profile else None
		app_data['assessment_id'] = assessment.id if assessment else None
		app_data['assessment_status'] = assessment.status if assessment else None
		app_data['action_plan_id'] = action_plan.id if action_plan else None
		app_data['action_plan_status'] = action_plan.status if action_plan else None
		
		# Inject edit permission flags
		from ..models import FormConfiguration
		can_edit_profile = False
		can_edit_assessment = False
		can_edit_action_plan = False
		if institution_college:
			config, _ = FormConfiguration.objects.get_or_create(college=institution_college)
			can_edit_profile = config.can_edit_profile
			can_edit_assessment = config.can_edit_assessment
			can_edit_action_plan = config.can_edit_action_plan
		
		app_data['can_edit_profile'] = can_edit_profile
		app_data['can_edit_assessment'] = can_edit_assessment
		app_data['can_edit_action_plan'] = can_edit_action_plan
		
		# Dynamic Action Plan completion & evaluation calculations
		filled_criteria_count = 0
		on_track_count = 0
		below_benchmark_count = 0
		unfilled_count = 0

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		baseline_on_track = 0
		yr1_on_track = 0
		yr2_on_track = 0
		yr3_on_track = 0

		below_benchmark_list = []
		roadmap_list = []

		if action_plan and action_plan.criteria_data:
			for i in range(1, 27):
				c_key = f'c{i}'
				c_data = action_plan.criteria_data.get(c_key, {})
				baseline_val = c_data.get('baseline')
				yr1_val = c_data.get('yr1')
				yr2_val = c_data.get('yr2')
				yr3_val = c_data.get('yr3')
				
				# Check if filled
				if c_data.get('baseline') or c_data.get('yr1') or c_data.get('yr2') or c_data.get('yr3'):
					filled_criteria_count += 1
				
				bm = benchmarks_map.get(i)
				if bm:
					status_baseline = "empty"
					status_yr1 = "empty"
					status_yr2 = "empty"
					status_yr3 = "empty"

					# Evaluate baseline for health metrics
					if baseline_val is not None and baseline_val != "":
						status_baseline = evaluate_criterion(baseline_val, bm.benchmark_value, bm.benchmark_type)
						if status_baseline == "green":
							on_track_count += 1
							baseline_on_track += 1
						elif status_baseline == "red":
							below_benchmark_count += 1
						else:
							unfilled_count += 1
					else:
						unfilled_count += 1

					# Evaluate Year 1 Target
					if yr1_val is not None and yr1_val != "":
						status_yr1 = evaluate_criterion(yr1_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr1 == "green":
							yr1_on_track += 1

					# Evaluate Year 2 Target
					if yr2_val is not None and yr2_val != "":
						status_yr2 = evaluate_criterion(yr2_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr2 == "green":
							yr2_on_track += 1

					# Evaluate Year 3 Target
					if yr3_val is not None and yr3_val != "":
						status_yr3 = evaluate_criterion(yr3_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr3 == "green":
							yr3_on_track += 1

					gap_display = ""
					if status_baseline == "red":
						try:
							bv = float(baseline_val)
							tgt = float(bm.benchmark_value)
							diff = tgt - bv
							if bm.benchmark_type in ["gte", "exact", "eq"]:
								if diff > 0:
									gap_display = f"-{diff:g} {bm.unit}"
							elif bm.benchmark_type in ["lte", "lt"]:
								if diff < 0:
									gap_display = f"+{abs(diff):g} {bm.unit}"
						except:
							pass

					item = {
						'criteria_id': i,
						'label': bm.label,
						'baseline': baseline_val,
						'yr1': yr1_val,
						'yr2': yr2_val,
						'yr3': yr3_val,
						'benchmark_value': bm.benchmark_value,
						'benchmark_display': bm.benchmark_display,
						'unit': bm.unit,
						'is_ratio': bm.is_ratio,
						'status_baseline': status_baseline,
						'status_yr1': status_yr1,
						'status_yr2': status_yr2,
						'status_yr3': status_yr3,
						'gap_display': gap_display
					}
					roadmap_list.append(item)
					if status_baseline == "red":
						below_benchmark_list.append(item)
				else:
					unfilled_count += 1
		else:
			unfilled_count = 26
			# Populate empty roadmap list using benchmarks
			for i in range(1, 27):
				bm = benchmarks_map.get(i)
				if bm:
					roadmap_list.append({
						'criteria_id': i,
						'label': bm.label,
						'baseline': '',
						'yr1': '',
						'yr2': '',
						'yr3': '',
						'benchmark_value': bm.benchmark_value,
						'benchmark_display': bm.benchmark_display,
						'unit': bm.unit,
						'is_ratio': bm.is_ratio,
						'status_baseline': 'empty',
						'status_yr1': 'empty',
						'status_yr2': 'empty',
						'status_yr3': 'empty',
						'gap_display': ''
					})

		app_data['action_plan_completion'] = int((filled_criteria_count / 26) * 100) if action_plan else 0
		app_data['action_plan_on_track_count'] = on_track_count
		app_data['action_plan_below_benchmark_count'] = below_benchmark_count
		app_data['action_plan_unfilled_count'] = unfilled_count
		app_data['action_plan_health_score'] = int((on_track_count / 26) * 100)
		app_data['action_plan_last_saved'] = action_plan.last_saved.isoformat() if (action_plan and action_plan.last_saved) else None
		app_data['action_plan_form_status'] = action_plan.status if action_plan else 'not_started'
		app_data['action_plan_filled_count'] = filled_criteria_count
		app_data['action_plan_compliance_projection'] = [
			{ 'year': 'Baseline', 'on_track': baseline_on_track, 'total': 26 },
			{ 'year': 'Year 1', 'on_track': yr1_on_track, 'total': 26 },
			{ 'year': 'Year 2', 'on_track': yr2_on_track, 'total': 26 },
			{ 'year': 'Year 3', 'on_track': yr3_on_track, 'total': 26 },
		]
		app_data['below_benchmark_list'] = below_benchmark_list
		app_data['roadmap_list'] = roadmap_list

		# Parse Student Progression Funnel Data (Criterion 5) from SelfAssessment
		funnel_data = {
			"y4": {
				"career_guided": 0.0,
				"placed": 0.0,
				"higher_ed": 0.0,
				"comp_exams": 0.0,
			},
			"y5": {
				"career_guided": 0.0,
				"placed": 0.0,
				"higher_ed": 0.0,
				"comp_exams": 0.0,
			}
		}

		if assessment and assessment.criteria_data:
			c_data = assessment.criteria_data
			
			def clean_float(val, fallback):
				if val is None or val == "":
					return fallback
				try:
					cleaned = str(val).replace("%", "").strip()
					return float(cleaned)
				except:
					return fallback

			c32_data = c_data.get("c32", {})
			c33_data = c_data.get("c33", {})
			c35_data = c_data.get("c35", {})
			c36_data = c_data.get("c36", {})

			if isinstance(c32_data, dict):
				funnel_data["y4"]["placed"] = clean_float(c32_data.get("y4"), 0.0)
				funnel_data["y5"]["placed"] = clean_float(c32_data.get("y5"), 0.0)
			
			if isinstance(c33_data, dict):
				funnel_data["y4"]["higher_ed"] = clean_float(c33_data.get("y4"), 0.0)
				funnel_data["y5"]["higher_ed"] = clean_float(c33_data.get("y5"), 0.0)

			if isinstance(c35_data, dict):
				funnel_data["y4"]["career_guided"] = clean_float(c35_data.get("y4"), 0.0)
				funnel_data["y5"]["career_guided"] = clean_float(c35_data.get("y5"), 0.0)

			if isinstance(c36_data, dict):
				funnel_data["y4"]["comp_exams"] = clean_float(c36_data.get("y4"), 0.0)
				funnel_data["y5"]["comp_exams"] = clean_float(c36_data.get("y5"), 0.0)

		app_data['student_progression_funnel'] = funnel_data

		app_data['documents_uploaded'] = docs.count()
		app_data['documents_total'] = 7
		app_data['document_types_uploaded'] = list(docs.values_list('document_type', flat=True))
		app_data['aishe_code'] = user.college.code if user.college else ''
		app_data['institution_name'] = user.college.name if user.college else ''
		app_data['principal_name'] = f'{user.first_name} {user.last_name}'.strip() or user.email
		app_data['institutional_email'] = user.college.email if user.college else ''
		app_data['institutional_address'] = user.college.address if user.college else ''
		app_data['campus_address'] = user.college.campus_address if user.college else ''
		app_data['institution_type'] = user.college.college_type if user.college else ''
		app_data['associated_university'] = user.college.affiliated_university if user.college else ''
		app_data['academic_year'] = get_current_academic_year()

		return success_response('Dashboard data retrieved successfully.', app_data)

	def put(self, request):
		user = request.user
		if not user.college:
			return error_response('No associated college record found for user.', status_code=400)

		# Extract fields from request payload
		institution_name = request.data.get('institution_name', '').strip()
		aishe_code = request.data.get('aishe_code', '').strip()
		principal_name = request.data.get('principal_name', '').strip()
		institutional_email = request.data.get('institutional_email', '').strip()
		institutional_address = request.data.get('institutional_address', '').strip()
		campus_address = request.data.get('campus_address', '').strip()
		institution_type = request.data.get('institution_type', '').strip()
		associated_university = request.data.get('associated_university', '').strip()

		# Validations
		if not institution_name:
			return error_response('Institution name is required.', status_code=400)
		if not aishe_code:
			return error_response('AISHE Code is required.', status_code=400)

		# Check uniqueness for code
		if College.objects.filter(code=aishe_code).exclude(pk=user.college.pk).exists():
			return error_response('An institution with this AISHE Code already exists.', status_code=400)
		# Check uniqueness for name
		if College.objects.filter(name=institution_name).exclude(pk=user.college.pk).exists():
			return error_response('An institution with this name already exists.', status_code=400)

		# Update College fields
		college = user.college
		college.name = institution_name
		college.code = aishe_code
		college.email = institutional_email
		college.address = institutional_address
		college.campus_address = campus_address
		college.college_type = institution_type
		college.affiliated_university = associated_university
		college.save()

		# Update User (Principal) fields
		if principal_name:
			parts = principal_name.split(' ', 1)
			user.first_name = parts[0]
			user.last_name = parts[1] if len(parts) > 1 else ''
			user.save(update_fields=['first_name', 'last_name'])

		# Update Application fields to keep them in sync
		app = _institution_queryset(Application, user).first()
		if app:
			app.principal_name = principal_name
			app.college_name = institution_name
			app.save(update_fields=['principal_name', 'college_name'])

		# Build response payload
		data = {
			'institution_name': college.name,
			'aishe_code': college.code,
			'principal_name': f'{user.first_name} {user.last_name}'.strip(),
			'institutional_email': college.email,
			'institutional_address': college.address,
			'campus_address': college.campus_address,
			'institution_type': college.college_type,
			'associated_university': college.affiliated_university,
			'academic_year': get_current_academic_year()
		}

		return success_response('Institution settings updated successfully.', data)


class AdminDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		applications = Application.objects.exclude(status='draft')
		
		# Summary Stats
		total_received = applications.count()
		under_review = applications.filter(status='under_review').count()
		shortlisted = applications.filter(status='shortlisted').count()
		rejected = applications.filter(status='rejected').count()

		# Institution counts
		total_colleges = College.objects.filter(is_active=True).count()
		total_principal_users = User.objects.filter(role='principal', is_active=True).count()

		# Recent Activity (last 5 status changes across all apps)
		recent_activities = []
		for app in applications:
			for history in app.status_history:
				recent_activities.append({
					'collegeName': app.college_name,
					'status': history.get('status'),
					'time': history.get('changed_at'),
					'remarks': history.get('remarks', '')
				})
		
		# Sort by time descending and take top 5
		recent_activities.sort(key=lambda x: x['time'], reverse=True)
		recent_activities = recent_activities[:5]

		# Format recent activity for frontend
		formatted_activity = []
		status_map = {
			'submitted': 'submitted application',
			'under_review': 'moved to review',
			'shortlisted': 'shortlisted by committee',
			'rejected': 'application was rejected',
			'approved': 'application was approved'
		}
		for act in recent_activities:
			status_text = status_map.get(act['status'], f"changed status to {act['status']}")
			formatted_activity.append({
				'text': f"{act['collegeName']} {status_text}",
				'time': act['time']
			})

		# District Applications (Consolidated statewide registry of all colleges)
		district_applications = []
		status_label_map = {
			'not_started': 'Not Started',
			'draft': 'Draft',
			'submitted': 'Submitted',
			'under_review': 'Under Review',
			'shortlisted': 'Shortlisted',
			'approved': 'Approved',
			'rejected': 'Rejected'
		}

		# Prefetch all active colleges and batch load related records to resolve N+1 performance bottlenecks
		active_colleges = list(College.objects.filter(is_active=True).order_by('name'))
		
		# Batch fetch principals, applications, profiles, assessments, and action plans in bulk
		principals = list(User.objects.filter(role='principal', college__in=active_colleges))
		principal_map = {p.college_id: p for p in principals}
		
		apps = list(Application.objects.filter(college_user__in=principals))
		app_map = {app.college_user_id: app for app in apps}
		
		profiles = list(CollegeProfile.objects.filter(college_user__in=principals))
		profile_map = {prof.college_user_id: prof for prof in profiles}
		
		assessments = list(SelfAssessment.objects.filter(college_user__in=principals))
		assessment_map = {ass.college_user_id: ass for ass in assessments}
		
		plans = list(AnnualActionPlan.objects.filter(college_user__in=principals))
		plan_map = {plan.college_user_id: plan for plan in plans}

		for college in active_colleges:
			principal = principal_map.get(college.id)
			app = app_map.get(principal.id) if principal else None
			
			if app:
				profile = profile_map.get(app.college_user_id)
				district = profile.city if profile and profile.city else (college.district or "Not Specified")
				college_id = app.display_application_id if app else None
				college_code = college.code
				overall_pct = app.overall_completion or 0
				app_status = app.status
				
				# Smart fallback for submission date
				sub_date = app.submitted_at
				if not sub_date:
					if profile and profile.submitted_at:
						sub_date = profile.submitted_at
					else:
						assessment = assessment_map.get(app.college_user_id)
						if assessment and assessment.submitted_at:
							sub_date = assessment.submitted_at
				if not sub_date and app_status not in ['draft', 'not_started']:
					# Check status history for any submission/review transitions
					history = app.status_history or []
					for h in history:
						if h.get('status') not in ['draft', 'not_started'] and h.get('changed_at'):
							try:
								from django.utils.dateparse import parse_datetime
								parsed = parse_datetime(h.get('changed_at'))
								if parsed:
									sub_date = parsed
									break
							except Exception:
								pass
				if not sub_date and app_status not in ['draft', 'not_started']:
					sub_date = app.updated_at or app.created_at
				
				submitted_on = sub_date.isoformat() if sub_date else None
				college_user_id = app.college_user_id
			else:
				district = college.district or "Not Specified"
				college_id = f"NEW-{college.code.upper()}"
				college_code = college.code
				overall_pct = 0
				app_status = 'not_started'
				submitted_on = "N/A"
				college_user_id = principal.id if principal else None

			district_applications.append({
				'collegeId': college_id,
				'collegeUserId': college_user_id,
				'collegeCode': college_code,
				'district': district,
				'collegeName': college.name,
				'submittedOn': submitted_on,
				'status': status_label_map.get(app_status, 'Not Started'),
				'overall_completion': overall_pct
			})

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		# Institutions list from College model for the Institutions tab
		institutions_list = []
		for college in active_colleges:
			principal_user = principal_map.get(college.id)
			principal_name = ''
			if principal_user:
				principal_name = f"{principal_user.first_name or ''} {principal_user.last_name or ''}".strip()
				if not principal_name:
					principal_name = principal_user.email

			# 1. Fetch Annual Action Plan for scoring/grading
			plan = plan_map.get(principal_user.id) if principal_user else None
			score = None
			grade = None
			has_action_plan = False
			if plan and plan.criteria_data:
				has_action_plan = True
				on_track_count = 0
				for i in range(1, 27):
					c_key = f'c{i}'
					c_data = plan.criteria_data.get(c_key, {})
					baseline_val = c_data.get('baseline')
					bm = benchmarks_map.get(i)
					if bm and baseline_val is not None and baseline_val != "":
						status_baseline = evaluate_criterion(baseline_val, bm.benchmark_value, bm.benchmark_type)
						if status_baseline == "green":
							on_track_count += 1
				score = int((on_track_count / 26) * 100)
				
				# Grade Logic
				if score >= 90:
					grade = 'A++'
				elif score >= 80:
					grade = 'A+'
				elif score >= 70:
					grade = 'A'
				elif score >= 60:
					grade = 'B+'
				elif score >= 50:
					grade = 'B'
				else:
					grade = 'C'

			# 2. Fetch CollegeProfile to extract real student count
			profile = profile_map.get(principal_user.id) if principal_user else None
			students = 0
			if profile and profile.student_enrollment:
				try:
					students = sum(int(v) for v in profile.student_enrollment.values() if str(v).isdigit())
				except:
					pass

			institutions_list.append({
				'code': college.code,
				'name': college.name,
				'district': college.district or 'Not Specified',
				'type': college.get_college_type_display() if college.college_type else 'Not Specified',
				'typeValue': college.college_type or '',
				'naacGrade': college.naac_grade or '—',
				'establishedYear': college.established_year,
				'email': college.email or '',
				'affiliatedUniversity': college.affiliated_university or '',
				'principalName': principal_name,
				'isVerified': college.is_verified,
				'isModelSanskriti': college.is_model_sanskriti,
				'score': score,
				'grade': grade,
				'students': students,
				'hasActionPlan': has_action_plan,
			})

		# Redesigned Consolidated Submission Compliance Stats using memory status mapping
		app_status_map = {app.college_user_id: app.status for app in Application.objects.all()}

		# Helper to count states for a model queryset
		def get_compliance_counts(model_class):
			submitted = 0
			resubmitted = 0
			approved = 0
			rejected = 0
			draft = 0
			for obj in model_class.objects.only('college_user_id', 'status').all():
				user_id = obj.college_user_id
				status_val = obj.status
				
				# Check if overall application has a finalizing state
				app_status = app_status_map.get(user_id)
				if app_status in ['rejected', 'approved', 'shortlisted']:
					status_val = app_status
				
				if status_val == 'submitted':
					submitted += 1
				elif status_val == 'resubmitted':
					resubmitted += 1
				elif status_val in ['approved', 'shortlisted']:
					approved += 1
				elif status_val == 'rejected':
					rejected += 1
				elif status_val == 'draft':
					draft += 1
					
			not_started = max(0, total_colleges - submitted - resubmitted - approved - rejected - draft)
			return {
				'submitted': submitted,
				'resubmitted': resubmitted,
				'approved': approved,
				'rejected': rejected,
				'draft': draft,
				'not_started': not_started,
				'total': total_colleges
			}

		submission_compliance_stats = {
			'profile': get_compliance_counts(CollegeProfile),
			'assessment': get_compliance_counts(SelfAssessment),
			'action_plan': get_compliance_counts(AnnualActionPlan),
		}
		
		# Group colleges by district and count submissions
		districts_data = {}
		for col in active_colleges:
			d = col.district or "Not Specified"
			if d not in districts_data:
				districts_data[d] = {"submitted": 0, "pending": 0, "total": 0}
			districts_data[d]["total"] += 1
			
			principal = principal_map.get(col.id)
			if principal:
				plan = plan_map.get(principal.id)
				if plan and plan.status == 'submitted':
					districts_data[d]["submitted"] += 1
				else:
					districts_data[d]["pending"] += 1
			else:
				districts_data[d]["pending"] += 1

		district_compliance = []

		for d, vals in districts_data.items():
			district_compliance.append({
				"district": d,
				"submitted": vals["submitted"],
				"pending": vals["pending"],
				"total": vals["total"]
			})
		district_compliance.sort(key=lambda x: x["total"], reverse=True)
		# Take top 8 districts for cleaner display in charts
		district_compliance = district_compliance[:8]

		# Calculate statewide average trends for 5 key criteria
		all_plans = AnnualActionPlan.objects.all()
		target_criteria = [
			{"id": 1, "label": "Students Enrolled", "unit": "count"},
			{"id": 6, "label": "Enrolment Rate (%)", "unit": "%"},
			{"id": 8, "label": "Student-Teacher Ratio", "unit": "ratio"},
			{"id": 18, "label": "Student-Computer Ratio", "unit": "ratio"},
			{"id": 21, "label": "Placement Rate (%)", "unit": "%"},
		]

		criteria_trends = []
		for tc in target_criteria:
			c_id = tc["id"]
			c_key = f"c{c_id}"
			
			# Extract arrays
			baselines = []
			yr1s = []
			yr2s = []
			yr3s = []
			
			for p in all_plans:
				c_data = p.criteria_data.get(c_key, {}) if p.criteria_data else {}
				try:
					if c_data.get("baseline"): baselines.append(float(c_data["baseline"]))
					if c_data.get("yr1"): yr1s.append(float(c_data["yr1"]))
					if c_data.get("yr2"): yr2s.append(float(c_data["yr2"]))
					if c_data.get("yr3"): yr3s.append(float(c_data["yr3"]))
				except (ValueError, TypeError):
					pass
					
			avg_baseline = round(sum(baselines) / len(baselines), 1) if baselines else 0.0
			avg_yr1 = round(sum(yr1s) / len(yr1s), 1) if yr1s else 0.0
			avg_yr2 = round(sum(yr2s) / len(yr2s), 1) if yr2s else 0.0
			avg_yr3 = round(sum(yr3s) / len(yr3s), 1) if yr3s else 0.0
			
			has_real_data = bool(baselines or yr1s or yr2s or yr3s)
					
			criteria_trends.append({
				"criteria_id": c_id,
				"label": tc["label"],
				"unit": tc["unit"],
				"baseline": avg_baseline,
				"yr1": avg_yr1,
				"yr2": avg_yr2,
				"yr3": avg_yr3,
				"has_real_data": has_real_data
			})

		# Calculate individual college action plan data for the admin chart filtering
		college_plans = []
		for plan in AnnualActionPlan.objects.select_related('college_user__college').all():
			college = plan.college_user.college
			if college:
				college_plans.append({
					'college_id': college.id,
					'college_code': college.code,
					'college_name': college.name,
					'status': plan.status,
					'criteria_data': plan.criteria_data
				})

		data = {
			'stats': [
				{'title': 'Total Applications', 'value': str(total_received), 'icon': 'FileText'},
				{'title': 'Under Review', 'value': str(under_review), 'icon': 'FlaskConical'},
				{'title': 'Shortlisted', 'value': str(shortlisted), 'icon': 'BarChart3'},
				{'title': 'Rejected', 'value': str(rejected), 'icon': 'SlidersHorizontal'},
			],
			'total_colleges': total_colleges,
			'total_principal_users': total_principal_users,
			'academic_year': get_current_academic_year(),
			'applications': district_applications,
			'recentActivity': formatted_activity,
			'institutions': institutions_list,
			'submission_compliance_stats': submission_compliance_stats,
			'district_compliance': district_compliance,
			'criteria_trends': criteria_trends,
			'college_plans': college_plans,
		}
		return success_response('Admin dashboard data retrieved successfully.', data)


class MentorDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated, IsMentorRole]

	def get(self, request):
		from ..models import MentorAssignment, MentorReview

		# Get colleges assigned to this mentor
		assigned_college_ids = MentorAssignment.objects.filter(
			mentor=request.user,
			is_active=True,
		).values_list('college_id', flat=True)

		# Get principals for those colleges
		assigned_principals = User.objects.filter(
			role=User.Role.PRINCIPAL,
			college_id__in=assigned_college_ids,
		)

		# Get applications for assigned colleges
		applications = Application.objects.filter(
			college_user__in=assigned_principals,
		).select_related('college_user__college')

		# Summary Stats
		total_assigned = assigned_college_ids.count()
		submitted_apps = applications.exclude(status='draft')
		reviewed_count = MentorReview.objects.filter(
			mentor=request.user,
			status='completed',
		).count()
		pending_review = submitted_apps.filter(
			status__in=['submitted', 'under_review']
		).count()
		revision_requested = MentorReview.objects.filter(
			mentor=request.user,
			status='revision_requested',
		).count()

		# Build assignments list with review data
		mentor_assignments = []
		reviews_map = {
			r.application_id: r
			for r in MentorReview.objects.filter(mentor=request.user)
		}

		status_label_map = {
			'draft': 'Draft',
			'submitted': 'Pending Review',
			'under_review': 'Under Review',
			'shortlisted': 'Recommended',
			'rejected': 'Not Recommended',
			'approved': 'Approved',
		}

		for app in applications.order_by('-submitted_at', '-updated_at'):
			college = app.college_user.college if app.college_user else None
			profile = CollegeProfile.objects.filter(college_user=app.college_user).first()
			assessment = SelfAssessment.objects.filter(college_user=app.college_user).first()
			action_plan = AnnualActionPlan.objects.filter(college_user=app.college_user).first()

			district = profile.city if profile and profile.city else (college.district if college else 'Not Specified')
			college_code = college.code if college else ''

			# Determine review status
			review = reviews_map.get(app.id)
			review_status = review.get_status_display() if review else 'Not Started'

			# Smart fallback for submission date
			sub_date = app.submitted_at
			if not sub_date:
				if profile and profile.submitted_at:
					sub_date = profile.submitted_at
				elif assessment and assessment.submitted_at:
					sub_date = assessment.submitted_at
				elif action_plan and action_plan.submitted_at:
					sub_date = action_plan.submitted_at
			if not sub_date and app.status not in ['draft', 'not_started']:
				history = app.status_history or []
				for h in history:
					if h.get('status') not in ['draft', 'not_started'] and h.get('changed_at'):
						try:
							from django.utils.dateparse import parse_datetime
							parsed = parse_datetime(h.get('changed_at'))
							if parsed:
								sub_date = parsed
								break
						except Exception:
							pass
			if not sub_date and app.status not in ['draft', 'not_started']:
				sub_date = app.updated_at or app.created_at

			submitted_on_val = sub_date.isoformat() if sub_date else None

			mentor_assignments.append({
				'collegeId': app.display_application_id if app else None,
				'collegeUserId': app.college_user_id,
				'collegeCode': college_code,
				'collegeName': app.college_name,
				'district': district,
				'submittedOn': submitted_on_val,
				'score': '-',
				'status': status_label_map.get(app.status, app.get_status_display()),
				'applicationStatus': app.status,
				'reviewStatus': review_status,
				'profileStatus': profile.status if profile else 'not_started',
				'assessmentStatus': assessment.status if assessment else 'not_started',
				'actionPlanStatus': action_plan.status if action_plan else 'not_started',
				'hasReview': review is not None,
			})

		# Also list assigned colleges that don't have applications yet
		colleges_with_apps = set(
			app.college_user.college_id
			for app in applications
			if app.college_user and app.college_user.college
		)
		for college_id in assigned_college_ids:
			if college_id not in colleges_with_apps:
				try:
					college = College.objects.get(id=college_id)
					mentor_assignments.append({
						'collegeId': None,
						'collegeUserId': None,
						'collegeCode': college.code,
						'collegeName': college.name,
						'district': college.district or 'Not Specified',
						'submittedOn': 'N/A',
						'score': '-',
						'status': 'Not Started',
						'applicationStatus': 'not_started',
						'reviewStatus': 'Not Started',
						'profileStatus': 'not_started',
						'assessmentStatus': 'not_started',
						'actionPlanStatus': 'not_started',
						'hasReview': False,
					})
				except College.DoesNotExist:
					pass

		data = {
			'stats': [
				{'title': 'Assigned Colleges', 'value': str(total_assigned), 'icon': 'FolderOpen'},
				{'title': 'Reviews Completed', 'value': str(reviewed_count), 'icon': 'FileText'},
				{'title': 'Pending Review', 'value': str(pending_review), 'icon': 'FlaskConical'},
				{'title': 'Revision Requested', 'value': str(revision_requested), 'icon': 'AlertCircle'},
			],
			'assignments': mentor_assignments,
			'academic_year': get_current_academic_year(),
		}
		return success_response('Mentor dashboard data retrieved successfully.', data)

