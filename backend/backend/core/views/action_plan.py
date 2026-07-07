from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import AnnualActionPlanSerializer
from ..models import User, AnnualActionPlan, College, CollegeProfile, ActionPlanBenchmark
from .permissions import (
	IsPrincipalRole,
	_institution_queryset,
	_get_object_polymorphic,
	_same_institution,
	evaluate_criterion,
	_is_mentor_for_college,
)


class AnnualActionPlanCreateView(APIView):
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		existing = _institution_queryset(AnnualActionPlan, request.user).first()
		if existing:
			if request.data and any(k for k in request.data if k not in ['college_user', 'status']):
				serializer = AnnualActionPlanSerializer(existing, data=request.data, partial=True)
				serializer.is_valid(raise_exception=True)
				serializer.save()
				return success_response('Action plan saved successfully.', serializer.data)
			serializer = AnnualActionPlanSerializer(existing)
			return success_response('Action plan already exists.', serializer.data)

		serializer = AnnualActionPlanSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)
		return success_response(
			'Action plan created successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class AnnualActionPlanDetailView(APIView):
	permission_classes = [IsAuthenticated]

	def get_object(self, pk):
		return _get_object_polymorphic(AnnualActionPlan, pk)

	def get(self, request, pk):
		plan = self.get_object(pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_404_NOT_FOUND)
		
		# Access control checks
		if request.user.role == User.Role.PRINCIPAL:
			if not _same_institution(plan.college_user, request.user):
				raise PermissionDenied('You can only view action plans for your own institution.')
		elif request.user.role == User.Role.MENTOR:
			college = getattr(plan.college_user, 'college', None)
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')
		elif request.user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

		serializer = AnnualActionPlanSerializer(plan)
		res_data = serializer.data

		# Check if resubmitted and compare
		if plan.status == 'resubmitted' or request.query_params.get('compare') == 'true':
			college = getattr(plan.college_user, 'college', None)
			if college:
				from ..models import SubmissionHistory
				from .form_configs import compute_form_diff
				histories = SubmissionHistory.objects.filter(college=college, form_type='action_plan').order_by('submitted_at')
				if len(histories) > 1:
					prev_history = list(histories)[len(histories) - 2]
					res_data['changes'] = compute_form_diff('action_plan', prev_history.data, res_data)
				else:
					res_data['changes'] = {}

		# Inject edit permission
		if request.user.role == User.Role.PRINCIPAL:
			college = getattr(request.user, 'college', None)
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				res_data['can_edit_action_plan'] = config.can_edit_action_plan
			else:
				res_data['can_edit_action_plan'] = False

		return success_response('Action plan retrieved successfully.', res_data)

	def put(self, request, pk):
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update action plans.')

		plan = self.get_object(pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_444_NOT_FOUND)

		if not _same_institution(plan.college_user, request.user):
			raise PermissionDenied('You can only update action plans for your own institution.')

		# Cannot update a submitted action plan unless temporary edit access is granted
		if plan.status in [AnnualActionPlan.Status.SUBMITTED, 'resubmitted']:
			college = getattr(plan.college_user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_action_plan
			if not has_permission:
				return error_response(
					'Cannot update a submitted action plan.',
					status_code=status.HTTP_400_BAD_REQUEST,
				)

		serializer = AnnualActionPlanSerializer(plan, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		serializer.save()
		return success_response('Action plan saved successfully.', serializer.data)


class AnnualActionPlanSubmitView(APIView):
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request, pk):
		plan = _get_object_polymorphic(AnnualActionPlan, pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_444_NOT_FOUND)

		if not _same_institution(plan.college_user, request.user):
			raise PermissionDenied('You can only submit action plans for your own institution.')

		was_submitted = plan.status in [AnnualActionPlan.Status.SUBMITTED, 'resubmitted']
		if was_submitted:
			college = getattr(request.user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_action_plan
			if not has_permission:
				return error_response(
					'Action plan has already been submitted and edit access is not active.',
					status_code=status.HTTP_400_BAD_REQUEST,
				)

		now = timezone.now()
		plan.status = 'resubmitted' if was_submitted else AnnualActionPlan.Status.SUBMITTED
		plan.submitted_at = now
		plan.save(update_fields=['status', 'submitted_at'])

		# Create submission history snapshot
		from ..models import SubmissionHistory, Application
		
		college = getattr(request.user, 'college', None)
		if college:
			serialized_data = AnnualActionPlanSerializer(plan).data
			SubmissionHistory.objects.create(
				college=college,
				form_type='action_plan',
				submitted_by=request.user,
				data=serialized_data
			)

			# Revoke edit permission
			from ..models import FormConfiguration
			config, _ = FormConfiguration.objects.get_or_create(college=college)
			config.can_edit_action_plan = False
			config.save()

			# Update Application status if resubmitted
			if was_submitted:
				app = Application.objects.filter(college_user=request.user).first()
				if app:
					app.status = 'resubmitted'
					app.submitted_at = now
					history = app.status_history or []
					history.append({
						'status': 'resubmitted',
						'changed_at': now.isoformat(),
						'changed_by': request.user.id,
						'remarks': 'Annual Action Plan form resubmitted by principal. Temporary edit access revoked.',
					})
					app.status_history = history
					app.save(update_fields=['status', 'submitted_at', 'status_history'])

		serializer = AnnualActionPlanSerializer(plan)
		return success_response('Action plan submitted successfully.', serializer.data)


class AnnualActionPlanMatrixAPIView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		# Fetch all active colleges and batch load related records to resolve N+1 performance bottlenecks
		active_colleges = list(College.objects.filter(is_active=True).order_by('name'))
		
		# Batch fetch principals, applications, profiles, assessments, and action plans in bulk
		principals = list(User.objects.filter(role='principal', college__in=active_colleges))
		principal_map = {p.college_id: p for p in principals}
		
		profiles = list(CollegeProfile.objects.filter(college_user__in=principals))
		profile_map = {prof.college_user_id: prof for prof in profiles}
		
		plans = list(AnnualActionPlan.objects.filter(college_user__in=principals))
		plan_map = {plan.college_user_id: plan for plan in plans}

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		# Institutions list
		institutions_list = []
		for college in active_colleges:
			principal_user = principal_map.get(college.id)
			principal_name = ''
			if principal_user:
				principal_name = f"{principal_user.first_name or ''} {principal_user.last_name or ''}".strip()
				if not principal_name:
					principal_name = principal_user.email

			# Fetch Annual Action Plan for scoring/grading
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

			# Fetch CollegeProfile to extract real student count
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

		# Calculate individual college action plan data
		college_plans = []
		for plan in plans:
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
			'colleges': institutions_list,
			'college_plans': college_plans,
		}
		return success_response('Annual Action Plan matrix data retrieved successfully.', data)


import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from django.http import HttpResponse
from .permissions import IsAdminRole

class AnnualActionPlanExportView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		colleges_param = request.query_params.get('colleges', 'all')
		selected_year = request.query_params.get('year', 'yr3')

		# Fetch active colleges
		colleges_qs = College.objects.filter(is_active=True).order_by('name')
		if colleges_param != 'all':
			codes = [c.strip() for c in colleges_param.split(',') if c.strip()]
			colleges_qs = colleges_qs.filter(code__in=codes)

		colleges = list(colleges_qs)
		if not colleges:
			return HttpResponse("No colleges found for export.", status=400)

		# Fetch related data
		benchmarks = list(ActionPlanBenchmark.objects.filter(is_active=True).order_by('criteria_id'))
		benchmark_map = {b.criteria_id: b for b in benchmarks}

		principals = User.objects.filter(role=User.Role.PRINCIPAL, college__in=colleges)
		principal_map = {p.college_id: p for p in principals}

		plans = AnnualActionPlan.objects.filter(college_user__in=principals)
		plan_map = {plan.college_user_id: plan for plan in plans}

		def clean_val(val):
			if val is None or val == '':
				return None
			val_str = str(val).replace('%', '').replace(':', '').strip()
			try:
				return float(val_str)
			except ValueError:
				return None

		def get_param_score(value, benchmark):
			if value is None or value == '':
				return 0
			num_val = clean_val(value)
			target = clean_val(benchmark.benchmark_value)
			if num_val is None or target is None:
				return 0
			
			b_type = benchmark.benchmark_type
			score = 0.0
			if b_type in ['gte', 'exact', 'eq']:
				if num_val >= target:
					score = 8.0
				else:
					score = (num_val / target) * 8.0 if target > 0 else 0.0
			elif b_type in ['lte', 'lt']:
				if num_val <= target:
					score = 8.0
				else:
					score = (target / num_val) * 8.0 if num_val > 0 else 0.0
			return min(8, max(0, round(score)))

		def calculate_normalized_score(plan, year):
			if not plan or not plan.criteria_data:
				return 0
			total_score = 0
			param_count = 0
			for i in range(1, 27):
				bm = benchmark_map.get(i)
				if bm:
					param_count += 1
					c_key = f"c{i}"
					val = plan.criteria_data.get(c_key, {}).get(year)
					total_score += get_param_score(val, bm)
			
			max_possible = param_count * 8
			return round((total_score / max_possible) * 100) if max_possible > 0 else 0

		def get_award(score):
			if score >= 90: return 'Platinum'
			if score >= 75: return 'Gold'
			if score >= 50: return 'Silver'
			if score >= 35: return 'Bronze'
			return 'No Award'

		tier_colors = {
			"Platinum": "E2E8F0",
			"Gold": "FEF08A",
			"Silver": "F1F5F9",
			"Bronze": "FFEDD5",
			"No Award": "FEE2E2"
		}

		# Colors
		navy_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
		amber_fill = PatternFill(start_color="D97706", end_color="D97706", fill_type="solid")
		light_blue_fill = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid")
		gray_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
		
		# Fonts
		font_title = Font(name="Calibri", size=18, bold=True, color="1E3A8A")
		font_subtitle = Font(name="Calibri", size=11, italic=True, color="475569")
		font_header = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
		font_section = Font(name="Calibri", size=12, bold=True, color="1E3A8A")
		font_bold = Font(name="Calibri", size=11, bold=True)
		font_regular = Font(name="Calibri", size=11)
		
		thin_border = Border(
			left=Side(style='thin', color='CBD5E1'),
			right=Side(style='thin', color='CBD5E1'),
			top=Side(style='thin', color='CBD5E1'),
			bottom=Side(style='thin', color='CBD5E1')
		)

		if selected_year == 'all':
			wb = openpyxl.Workbook()
			ws_cover = wb.active
			ws_cover.title = "Overview & Summary"
			ws_cover.views.sheetView[0].showGridLines = False

			ws_cover.column_dimensions['A'].width = 3
			ws_cover.column_dimensions['B'].width = 25
			ws_cover.column_dimensions['C'].width = 25
			ws_cover.column_dimensions['D'].width = 15
			ws_cover.column_dimensions['E'].width = 15
			ws_cover.column_dimensions['F'].width = 20

			ws_cover['B3'] = "SHIKSHA SETU - HARYANA"
			ws_cover['B3'].font = Font(name="Calibri", size=18, bold=True, color="1E3A8A")
			
			ws_cover['B4'] = "Department of Higher Education, Government of Haryana"
			ws_cover['B4'].font = font_subtitle
			
			for col in range(2, 7):
				cell = ws_cover.cell(row=6, column=col)
				cell.fill = navy_fill
			ws_cover.merge_cells("B6:F6")
			ws_cover['B6'] = "ANNUAL ACTION PLAN AUDIT REPORT (HISTORICAL)"
			ws_cover['B6'].font = font_header
			ws_cover['B6'].alignment = Alignment(horizontal="center", vertical="center")
			ws_cover.row_dimensions[6].height = 35

			# Report Metadata Section
			ws_cover['B8'] = "REPORT METADATA"
			ws_cover['B8'].font = font_section
			
			metadata = [
				("Generated On", timezone.now().strftime("%Y-%m-%d %H:%M:%S")),
				("Academic Year", "AY 2026-27"),
				("Evaluation Cycle", "ALL YEARS HISTORICAL"),
				("Export Scope", f"Single College" if len(colleges) == 1 else (f"Selected Colleges ({len(colleges)})" if colleges_param != 'all' else "All Colleges")),
				("Generated By", "DHE System Administrator")
			]

			curr_row = 9
			for label, val in metadata:
				ws_cover.cell(row=curr_row, column=2, value=label).font = font_bold
				ws_cover.cell(row=curr_row, column=2).fill = gray_fill
				ws_cover.cell(row=curr_row, column=2).border = thin_border
				
				ws_cover.cell(row=curr_row, column=3, value=val).font = font_regular
				ws_cover.cell(row=curr_row, column=3).border = thin_border
				
				ws_cover.merge_cells(start_row=curr_row, start_column=3, end_row=curr_row, end_column=6)
				for col in range(4, 7):
					ws_cover.cell(row=curr_row, column=col).border = thin_border
				curr_row += 1

			# Stats Calculations
			total_count = len(colleges)
			college_stats = []
			awards_counts_all = {
				'baseline': {"Platinum": 0, "Gold": 0, "Silver": 0, "Bronze": 0, "No Award": 0},
				'yr1': {"Platinum": 0, "Gold": 0, "Silver": 0, "Bronze": 0, "No Award": 0},
				'yr2': {"Platinum": 0, "Gold": 0, "Silver": 0, "Bronze": 0, "No Award": 0},
				'yr3': {"Platinum": 0, "Gold": 0, "Silver": 0, "Bronze": 0, "No Award": 0},
			}
			scores_all = {'baseline': [], 'yr1': [], 'yr2': [], 'yr3': []}

			for col_obj in colleges:
				p_user = principal_map.get(col_obj.id)
				plan = plan_map.get(p_user.id) if p_user else None
				
				s_base = calculate_normalized_score(plan, 'baseline')
				s_y1 = calculate_normalized_score(plan, 'yr1')
				s_y2 = calculate_normalized_score(plan, 'yr2')
				s_y3 = calculate_normalized_score(plan, 'yr3')
				
				scores_all['baseline'].append(s_base)
				scores_all['yr1'].append(s_y1)
				scores_all['yr2'].append(s_y2)
				scores_all['yr3'].append(s_y3)
				
				awards_counts_all['baseline'][get_award(s_base)] += 1
				awards_counts_all['yr1'][get_award(s_y1)] += 1
				awards_counts_all['yr2'][get_award(s_y2)] += 1
				awards_counts_all['yr3'][get_award(s_y3)] += 1
				
				college_stats.append({
					'college': col_obj,
					'baseline': s_base,
					'yr1': s_y1,
					'yr2': s_y2,
					'yr3': s_y3,
					'improvement': s_y3 - s_base
				})

			avg_base = round(sum(scores_all['baseline']) / total_count, 1) if total_count > 0 else 0
			avg_y1 = round(sum(scores_all['yr1']) / total_count, 1) if total_count > 0 else 0
			avg_y2 = round(sum(scores_all['yr2']) / total_count, 1) if total_count > 0 else 0
			avg_y3 = round(sum(scores_all['yr3']) / total_count, 1) if total_count > 0 else 0

			sorted_by_performance = sorted(college_stats, key=lambda x: x['yr3'], reverse=True)
			top_performers = sorted_by_performance[:3]
			lowest_performers = sorted_by_performance[-3:][::-1]
			
			sorted_by_improvement = sorted(college_stats, key=lambda x: x['improvement'], reverse=True)
			most_improved = sorted_by_improvement[:3]

			# Performance Summary Table on Cover
			curr_row += 1
			ws_cover.cell(row=curr_row, column=2, value="HISTORICAL PERFORMANCE SUMMARY").font = font_section
			curr_row += 1
			
			ws_cover.cell(row=curr_row, column=2, value="Evaluation Cycle").font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = light_blue_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			
			ws_cover.cell(row=curr_row, column=3, value="Average Score (out of 100)").font = font_bold
			ws_cover.cell(row=curr_row, column=3).fill = light_blue_fill
			ws_cover.cell(row=curr_row, column=3).border = thin_border
			ws_cover.merge_cells(start_row=curr_row, start_column=3, end_row=curr_row, end_column=6)
			for col in range(4, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			
			cycles = [
				("Baseline", avg_base),
				("Year 1", avg_y1),
				("Year 2", avg_y2),
				("Year 3", avg_y3)
			]
			for c_label, c_val in cycles:
				curr_row += 1
				ws_cover.cell(row=curr_row, column=2, value=c_label).font = font_regular
				ws_cover.cell(row=curr_row, column=2).border = thin_border
				
				ws_cover.cell(row=curr_row, column=3, value=f"{c_val} Marks").font = font_bold
				ws_cover.cell(row=curr_row, column=3).border = thin_border
				ws_cover.cell(row=curr_row, column=3).alignment = Alignment(horizontal="right")
				ws_cover.merge_cells(start_row=curr_row, start_column=3, end_row=curr_row, end_column=6)
				for col in range(4, 7):
					ws_cover.cell(row=curr_row, column=col).border = thin_border

			# Compliance split progression
			curr_row += 2
			ws_cover.cell(row=curr_row, column=2, value="COMPLIANCE TIER PROGRESSION").font = font_section
			curr_row += 1
			
			ws_cover.cell(row=curr_row, column=2, value="Tier Level").font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = light_blue_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			
			years = [("Baseline", 3), ("Year 1", 4), ("Year 2", 5), ("Year 3", 6)]
			for yr_name, col_idx in years:
				ws_cover.cell(row=curr_row, column=col_idx, value=yr_name).font = font_bold
				ws_cover.cell(row=curr_row, column=col_idx).fill = light_blue_fill
				ws_cover.cell(row=curr_row, column=col_idx).border = thin_border
				
			for tier_name in ["Platinum", "Gold", "Silver", "Bronze", "No Award"]:
				curr_row += 1
				ws_cover.cell(row=curr_row, column=2, value=tier_name).font = font_bold
				ws_cover.cell(row=curr_row, column=2).border = thin_border
				ws_cover.cell(row=curr_row, column=2).fill = PatternFill(start_color=tier_colors[tier_name], end_color=tier_colors[tier_name], fill_type="solid")
				
				for yr_key, col_idx in [('baseline', 3), ('yr1', 4), ('yr2', 5), ('yr3', 6)]:
					cnt = awards_counts_all[yr_key][tier_name]
					cell = ws_cover.cell(row=curr_row, column=col_idx, value=cnt)
					cell.font = font_regular
					cell.border = thin_border
					cell.alignment = Alignment(horizontal="center")

			# Highlights block
			curr_row += 2
			ws_cover.cell(row=curr_row, column=2, value="HISTORICAL INSIGHTS & HIGHLIGHTS").font = font_section
			curr_row += 1
			
			ws_cover.cell(row=curr_row, column=2, value="Top Performing Institutions (Year 3)").font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = gray_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			ws_cover.merge_cells(start_row=curr_row, start_column=2, end_row=curr_row, end_column=6)
			for col in range(3, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			
			for rank, item in enumerate(top_performers, 1):
				curr_row += 1
				val_str = f"{rank}. {item['college'].name} (Code: {item['college'].code}) — {item['yr3']} Marks ({get_award(item['yr3'])})"
				ws_cover.cell(row=curr_row, column=2, value=val_str).font = font_regular
				ws_cover.cell(row=curr_row, column=2).border = thin_border
				ws_cover.merge_cells(start_row=curr_row, start_column=2, end_row=curr_row, end_column=6)
				for col in range(3, 7):
					ws_cover.cell(row=curr_row, column=col).border = thin_border

			curr_row += 2
			ws_cover.cell(row=curr_row, column=2, value="Most Improved Institutions (Baseline ➔ Year 3)").font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = gray_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			ws_cover.merge_cells(start_row=curr_row, start_column=2, end_row=curr_row, end_column=6)
			for col in range(3, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			
			for rank, item in enumerate(most_improved, 1):
				curr_row += 1
				val_str = f"{rank}. {item['college'].name} (Code: {item['college'].code}) — Improved by +{item['improvement']} Marks (From {item['baseline']} to {item['yr3']})"
				ws_cover.cell(row=curr_row, column=2, value=val_str).font = font_regular
				ws_cover.cell(row=curr_row, column=2).border = thin_border
				ws_cover.merge_cells(start_row=curr_row, start_column=2, end_row=curr_row, end_column=6)
				for col in range(3, 7):
					ws_cover.cell(row=curr_row, column=col).border = thin_border

			# Detailed sheets for Baseline, Yr 1, Yr 2, Yr 3
			for yr_key, sheet_name in [('baseline', 'Baseline'), ('yr1', 'Year 1'), ('yr2', 'Year 2'), ('yr3', 'Year 3')]:
				ws_cycle = wb.create_sheet(title=sheet_name)
				ws_cycle.views.sheetView[0].showGridLines = True
				
				headers_cycle = [
					"S.No", "College Code", "College Name", "District", 
					"Affiliated University", "NAAC Grade", 
					"Score", "Tier"
				] + [f"P-{i}" for i in range(1, 27)]
				
				for col_num, header_title in enumerate(headers_cycle, 1):
					cell = ws_cycle.cell(row=1, column=col_num, value=header_title)
					cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
					cell.fill = navy_fill
					cell.alignment = Alignment(horizontal="center" if col_num not in [3, 5] else "left", vertical="center", wrap_text=True)
					cell.border = thin_border
					
				ws_cycle.row_dimensions[1].height = 28
				
				for index, col_obj in enumerate(colleges, 1):
					row_num = index + 1
					p_user = principal_map.get(col_obj.id)
					plan = plan_map.get(p_user.id) if p_user else None
					
					score = calculate_normalized_score(plan, yr_key)
					tier = get_award(score)
					
					p_scores = []
					for i in range(1, 27):
						bm = benchmark_map.get(i)
						c_key = f"c{i}"
						val = plan.criteria_data.get(c_key, {}).get(yr_key) if plan and plan.criteria_data else None
						p_scores.append(get_param_score(val, bm) if bm else 0)
						
					row_data = [
						index,
						col_obj.code,
						col_obj.name,
						col_obj.district or 'Not Specified',
						col_obj.affiliated_university or 'Not Affiliated',
						col_obj.naac_grade or '—',
						score,
						tier
					] + p_scores
					
					for col_num, val in enumerate(row_data, 1):
						cell = ws_cycle.cell(row=row_num, column=col_num, value=val)
						cell.font = font_regular
						cell.border = thin_border
						
						if col_num in [1, 2, 4, 6] or col_num > 8:
							cell.alignment = Alignment(horizontal="center")
						elif col_num in [3, 5]:
							cell.alignment = Alignment(horizontal="left")
						elif col_num == 7:
							cell.alignment = Alignment(horizontal="right")
							cell.number_format = '#,##0'
						elif col_num == 8:
							cell.alignment = Alignment(horizontal="center")
							cell.fill = PatternFill(start_color=tier_colors[tier], end_color=tier_colors[tier], fill_type="solid")
							cell.font = font_bold
							
				ws_cycle.freeze_panes = "A2"
				for col in ws_cycle.columns:
					max_len = 0
					col_letter = get_column_letter(col[0].column)
					for cell in col:
						if cell.value:
							max_len = max(max_len, len(str(cell.value)))
					ws_cycle.column_dimensions[col_letter].width = max(max_len + 3, 11)
				ws_cycle.auto_filter.ref = f"A1:{get_column_letter(len(headers_cycle))}{len(colleges) + 1}"

			# Trend Analysis Sheet
			ws_trend = wb.create_sheet(title="Trend Analysis")
			ws_trend.views.sheetView[0].showGridLines = True
			
			trend_headers = [
				"S.No", "College Code", "College Name", "District", "NAAC Grade",
				"Baseline Score", "Year 1 Score", "Year 2 Score", "Year 3 Score",
				"Overall Improvement", "Trend Indicator",
				"YoY Baseline➔Yr1", "YoY Yr1➔Yr2", "YoY Yr2➔Yr3",
				"Compliance Progression"
			]
			
			for col_num, header_title in enumerate(trend_headers, 1):
				cell = ws_trend.cell(row=1, column=col_num, value=header_title)
				cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
				cell.fill = amber_fill
				cell.alignment = Alignment(horizontal="center" if col_num not in [3] else "left", vertical="center", wrap_text=True)
				cell.border = thin_border
				
			ws_trend.row_dimensions[1].height = 28
			
			for index, item in enumerate(college_stats, 1):
				row_num = index + 1
				col_obj = item['college']
				
				b_score = item['baseline']
				y1_score = item['yr1']
				y2_score = item['yr2']
				y3_score = item['yr3']
				imp = item['improvement']
				
				if imp > 0:
					indicator = f"▲ +{imp}%"
				elif imp < 0:
					indicator = f"▼ {imp}%"
				else:
					indicator = "▬ 0%"
					
				yoy_1 = y1_score - b_score
				yoy_2 = y2_score - y1_score
				yoy_3 = y3_score - y2_score
				
				progression = f"{get_award(b_score)} ➔ {get_award(y1_score)} ➔ {get_award(y2_score)} ➔ {get_award(y3_score)}"
				
				row_data = [
					index,
					col_obj.code,
					col_obj.name,
					col_obj.district or '—',
					col_obj.naac_grade or '—',
					b_score,
					y1_score,
					y2_score,
					y3_score,
					imp,
					indicator,
					f"+{yoy_1}" if yoy_1 > 0 else str(yoy_1),
					f"+{yoy_2}" if yoy_2 > 0 else str(yoy_2),
					f"+{yoy_3}" if yoy_3 > 0 else str(yoy_3),
					progression
				]
				
				for col_num, val in enumerate(row_data, 1):
					cell = ws_trend.cell(row=row_num, column=col_num, value=val)
					cell.font = font_regular
					cell.border = thin_border
					
					if col_num in [1, 2, 4, 5, 15]:
						cell.alignment = Alignment(horizontal="center")
					elif col_num == 3:
						cell.alignment = Alignment(horizontal="left")
					elif col_num in [6, 7, 8, 9, 10]:
						cell.alignment = Alignment(horizontal="right")
						cell.number_format = '#,##0'
					elif col_num in [11, 12, 13, 14]:
						cell.alignment = Alignment(horizontal="center")
						if "▲" in str(val) or (isinstance(val, str) and val.startswith("+")):
							cell.fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
							cell.font = font_bold
						elif "▼" in str(val) or (isinstance(val, str) and val.startswith("-")):
							cell.fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
							cell.font = font_bold
							
			ws_trend.freeze_panes = "A2"
			for col in ws_trend.columns:
				max_len = 0
				col_letter = get_column_letter(col[0].column)
				for cell in col:
					if cell.value:
						max_len = max(max_len, len(str(cell.value)))
				ws_trend.column_dimensions[col_letter].width = max(max_len + 3, 11)
			ws_trend.auto_filter.ref = f"A1:{get_column_letter(len(trend_headers))}{len(college_stats) + 1}"

			# Detailed parameters side-by-side sheet if single college is exported
			if len(colleges) == 1:
				col_obj = colleges[0]
				sheet_title = f"{col_obj.code[:20]} Details"
				ws_col_detail = wb.create_sheet(title=sheet_title)
				ws_col_detail.views.sheetView[0].showGridLines = True
				
				ws_col_detail.merge_cells("A1:K1")
				ws_col_detail['A1'] = f"HISTORICAL DETAILED PARAMETER AUDIT: {col_obj.name.upper()}"
				ws_col_detail['A1'].font = Font(name="Calibri", size=12, bold=True, color="FFFFFF")
				ws_col_detail['A1'].fill = navy_fill
				ws_col_detail['A1'].alignment = Alignment(horizontal="center", vertical="center")
				ws_col_detail.row_dimensions[1].height = 24
				
				p_user = principal_map.get(col_obj.id)
				plan = plan_map.get(p_user.id) if p_user else None
				
				detail_headers = [
					"Parameter", "Criteria / Description", "Benchmark Target", 
					"Baseline Value", "Year 1 Value", "Year 2 Value", "Year 3 Value", 
					"Baseline Score", "Yr 1 Score", "Yr 2 Score", "Yr 3 Score"
				]
				
				for col_num, h_text in enumerate(detail_headers, 1):
					cell = ws_col_detail.cell(row=3, column=col_num, value=h_text)
					cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
					cell.fill = amber_fill
					cell.border = thin_border
					cell.alignment = Alignment(horizontal="center" if col_num != 2 else "left", vertical="center", wrap_text=True)
					
				ws_col_detail.row_dimensions[3].height = 24
				
				for i in range(1, 27):
					row_idx = i + 3
					bm = benchmark_map.get(i)
					label = bm.label if bm else f"Parameter {i}"
					target_disp = bm.benchmark_display if bm else "—"
					
					c_key = f"c{i}"
					v_baseline = plan.criteria_data.get(c_key, {}).get('baseline') if plan and plan.criteria_data else None
					v_yr1 = plan.criteria_data.get(c_key, {}).get('yr1') if plan and plan.criteria_data else None
					v_yr2 = plan.criteria_data.get(c_key, {}).get('yr2') if plan and plan.criteria_data else None
					v_yr3 = plan.criteria_data.get(c_key, {}).get('yr3') if plan and plan.criteria_data else None
					
					s_base = get_param_score(v_baseline, bm) if bm else 0
					s_yr1 = get_param_score(v_yr1, bm) if bm else 0
					s_yr2 = get_param_score(v_yr2, bm) if bm else 0
					s_yr3 = get_param_score(v_yr3, bm) if bm else 0
					
					ws_col_detail.cell(row=row_idx, column=1, value=f"P-{i}").font = font_bold
					ws_col_detail.cell(row=row_idx, column=1).alignment = Alignment(horizontal="center")
					
					ws_col_detail.cell(row=row_idx, column=2, value=label).font = font_regular
					ws_col_detail.cell(row=row_idx, column=2).alignment = Alignment(horizontal="left", wrap_text=True)
					
					ws_col_detail.cell(row=row_idx, column=3, value=target_disp).font = font_regular
					ws_col_detail.cell(row=row_idx, column=3).alignment = Alignment(horizontal="center")
					
					ws_col_detail.cell(row=row_idx, column=4, value=v_baseline if v_baseline is not None else "—").font = font_regular
					ws_col_detail.cell(row=row_idx, column=4).alignment = Alignment(horizontal="right")
					ws_col_detail.cell(row=row_idx, column=5, value=v_yr1 if v_yr1 is not None else "—").font = font_regular
					ws_col_detail.cell(row=row_idx, column=5).alignment = Alignment(horizontal="right")
					ws_col_detail.cell(row=row_idx, column=6, value=v_yr2 if v_yr2 is not None else "—").font = font_regular
					ws_col_detail.cell(row=row_idx, column=6).alignment = Alignment(horizontal="right")
					ws_col_detail.cell(row=row_idx, column=7, value=v_yr3 if v_yr3 is not None else "—").font = font_regular
					ws_col_detail.cell(row=row_idx, column=7).alignment = Alignment(horizontal="right")
					
					for sc_col_idx, sc_val in enumerate([s_base, s_yr1, s_yr2, s_yr3], 8):
						score_cell = ws_col_detail.cell(row=row_idx, column=sc_col_idx, value=sc_val)
						score_cell.font = font_bold
						score_cell.alignment = Alignment(horizontal="center")
						if sc_val == 8:
							score_cell.fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
						elif sc_val == 0:
							score_cell.fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
							
					for c in range(1, 12):
						ws_col_detail.cell(row=row_idx, column=c).border = thin_border
						
				ws_col_detail.freeze_panes = "A4"
				ws_col_detail.column_dimensions['A'].width = 12
				ws_col_detail.column_dimensions['B'].width = 45
				ws_col_detail.column_dimensions['C'].width = 18
				for c in ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K']:
					ws_col_detail.column_dimensions[c].width = 14

			response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
			response['Content-Disposition'] = 'attachment; filename="Annual_Action_Plan_Historical_Report.xlsx"'
			wb.save(response)
			return response


		# Fetch related data
		benchmarks = list(ActionPlanBenchmark.objects.filter(is_active=True).order_by('criteria_id'))
		benchmark_map = {b.criteria_id: b for b in benchmarks}

		principals = User.objects.filter(role=User.Role.PRINCIPAL, college__in=colleges)
		principal_map = {p.college_id: p for p in principals}

		plans = AnnualActionPlan.objects.filter(college_user__in=principals)
		plan_map = {plan.college_user_id: plan for plan in plans}

		def clean_val(val):
			if val is None or val == '':
				return None
			val_str = str(val).replace('%', '').replace(':', '').strip()
			try:
				return float(val_str)
			except ValueError:
				return None

		def get_param_score(value, benchmark):
			if value is None or value == '':
				return 0
			num_val = clean_val(value)
			target = clean_val(benchmark.benchmark_value)
			if num_val is None or target is None:
				return 0
			
			b_type = benchmark.benchmark_type
			score = 0.0
			if b_type in ['gte', 'exact', 'eq']:
				if num_val >= target:
					score = 8.0
				else:
					score = (num_val / target) * 8.0 if target > 0 else 0.0
			elif b_type in ['lte', 'lt']:
				if num_val <= target:
					score = 8.0
				else:
					score = (target / num_val) * 8.0 if num_val > 0 else 0.0
			return min(8, max(0, round(score)))

		def calculate_normalized_score(plan, year):
			if not plan or not plan.criteria_data:
				return 0
			total_score = 0
			param_count = 0
			for i in range(1, 27):
				bm = benchmark_map.get(i)
				if bm:
					param_count += 1
					c_key = f"c{i}"
					val = plan.criteria_data.get(c_key, {}).get(year)
					total_score += get_param_score(val, bm)
			
			max_possible = param_count * 8
			return round((total_score / max_possible) * 100) if max_possible > 0 else 0

		def get_award(score):
			if score >= 90: return 'Platinum'
			if score >= 75: return 'Gold'
			if score >= 50: return 'Silver'
			if score >= 35: return 'Bronze'
			return 'No Award'

		wb = openpyxl.Workbook()
		ws_cover = wb.active
		ws_cover.title = "Overview & Summary"
		ws_cover.views.sheetView[0].showGridLines = False

		# Colors
		navy_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
		amber_fill = PatternFill(start_color="D97706", end_color="D97706", fill_type="solid")
		light_blue_fill = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid")
		gray_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
		
		# Fonts
		font_title = Font(name="Calibri", size=18, bold=True, color="1E3A8A")
		font_subtitle = Font(name="Calibri", size=11, italic=True, color="475569")
		font_header = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
		font_section = Font(name="Calibri", size=12, bold=True, color="1E3A8A")
		font_bold = Font(name="Calibri", size=11, bold=True)
		font_regular = Font(name="Calibri", size=11)
		
		thin_border = Border(
			left=Side(style='thin', color='CBD5E1'),
			right=Side(style='thin', color='CBD5E1'),
			top=Side(style='thin', color='CBD5E1'),
			bottom=Side(style='thin', color='CBD5E1')
		)

		ws_cover.column_dimensions['A'].width = 3
		ws_cover.column_dimensions['B'].width = 25
		ws_cover.column_dimensions['C'].width = 25
		ws_cover.column_dimensions['D'].width = 15
		ws_cover.column_dimensions['E'].width = 15
		ws_cover.column_dimensions['F'].width = 20

		ws_cover['B3'] = "SHIKSHA SETU - HARYANA"
		ws_cover['B3'].font = Font(name="Calibri", size=18, bold=True, color="1E3A8A")
		
		ws_cover['B4'] = "Department of Higher Education, Government of Haryana"
		ws_cover['B4'].font = font_subtitle
		
		for col in range(2, 7):
			cell = ws_cover.cell(row=6, column=col)
			cell.fill = navy_fill
		ws_cover.merge_cells("B6:F6")
		ws_cover['B6'] = "ANNUAL ACTION PLAN AUDIT REPORT"
		ws_cover['B6'].font = font_header
		ws_cover['B6'].alignment = Alignment(horizontal="center", vertical="center")
		ws_cover.row_dimensions[6].height = 35

		# Report Metadata Section
		ws_cover['B8'] = "REPORT METADATA"
		ws_cover['B8'].font = font_section
		
		metadata = [
			("Generated On", timezone.now().strftime("%Y-%m-%d %H:%M:%S")),
			("Academic Year", "AY 2026-27"),
			("Evaluation Cycle", selected_year.upper()),
			("Export Scope", f"Single College" if len(colleges) == 1 else (f"Selected Colleges ({len(colleges)})" if colleges_param != 'all' else "All Colleges")),
			("Generated By", "DHE System Administrator")
		]

		curr_row = 9
		for label, val in metadata:
			ws_cover.cell(row=curr_row, column=2, value=label).font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = gray_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			
			ws_cover.cell(row=curr_row, column=3, value=val).font = font_regular
			ws_cover.cell(row=curr_row, column=3).border = thin_border
			
			ws_cover.merge_cells(start_row=curr_row, start_column=3, end_row=curr_row, end_column=6)
			for col in range(4, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			curr_row += 1

		# Stats
		total_count = len(colleges)
		scores_baseline = []
		scores_yr1 = []
		scores_yr2 = []
		scores_yr3 = []
		awards_counts = {"Platinum": 0, "Gold": 0, "Silver": 0, "Bronze": 0, "No Award": 0}

		for col_obj in colleges:
			p_user = principal_map.get(col_obj.id)
			plan = plan_map.get(p_user.id) if p_user else None
			
			s_baseline = calculate_normalized_score(plan, 'baseline')
			s_yr1 = calculate_normalized_score(plan, 'yr1')
			s_yr2 = calculate_normalized_score(plan, 'yr2')
			s_yr3 = calculate_normalized_score(plan, 'yr3')
			
			scores_baseline.append(s_baseline)
			scores_yr1.append(s_yr1)
			scores_yr2.append(s_yr2)
			scores_yr3.append(s_yr3)
			
			active_score = {
				'baseline': s_baseline,
				'yr1': s_yr1,
				'yr2': s_yr2,
				'yr3': s_yr3
			}[selected_year]
			awards_counts[get_award(active_score)] += 1

		curr_row += 2
		ws_cover.cell(row=curr_row, column=2, value="KEY STATISTICS").font = font_section
		curr_row += 1
		
		avg_baseline = round(sum(scores_baseline) / total_count, 1) if total_count > 0 else 0
		avg_yr1 = round(sum(scores_yr1) / total_count, 1) if total_count > 0 else 0
		avg_yr2 = round(sum(scores_yr2) / total_count, 1) if total_count > 0 else 0
		avg_yr3 = round(sum(scores_yr3) / total_count, 1) if total_count > 0 else 0
		
		stats = [
			("Total Institutions", total_count),
			("Average Score (Baseline)", f"{avg_baseline} / 100"),
			("Average Score (Year 1)", f"{avg_yr1} / 100"),
			("Average Score (Year 2)", f"{avg_yr2} / 100"),
			("Average Score (Year 3)", f"{avg_yr3} / 100"),
		]
		
		for label, val in stats:
			ws_cover.cell(row=curr_row, column=2, value=label).font = font_bold
			ws_cover.cell(row=curr_row, column=2).fill = gray_fill
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			
			ws_cover.cell(row=curr_row, column=3, value=val).font = font_regular
			ws_cover.cell(row=curr_row, column=3).border = thin_border
			ws_cover.merge_cells(start_row=curr_row, start_column=3, end_row=curr_row, end_column=6)
			for col in range(4, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			curr_row += 1

		# Compliance Split
		curr_row += 2
		ws_cover.cell(row=curr_row, column=2, value=f"COMPLIANCE TIER BREAKDOWN ({selected_year.upper()})").font = font_section
		curr_row += 1
		
		ws_cover.cell(row=curr_row, column=2, value="Tier Level").font = font_bold
		ws_cover.cell(row=curr_row, column=2).fill = light_blue_fill
		ws_cover.cell(row=curr_row, column=2).border = thin_border
		
		ws_cover.cell(row=curr_row, column=3, value="Institution Count").font = font_bold
		ws_cover.cell(row=curr_row, column=3).fill = light_blue_fill
		ws_cover.cell(row=curr_row, column=3).border = thin_border
		
		ws_cover.cell(row=curr_row, column=4, value="Percentage").font = font_bold
		ws_cover.cell(row=curr_row, column=4).fill = light_blue_fill
		ws_cover.cell(row=curr_row, column=4).border = thin_border
		ws_cover.merge_cells(start_row=curr_row, start_column=4, end_row=curr_row, end_column=6)
		for col in range(5, 7):
			ws_cover.cell(row=curr_row, column=col).border = thin_border
		curr_row += 1

		tier_colors = {
			"Platinum": "E2E8F0",
			"Gold": "FEF08A",
			"Silver": "F1F5F9",
			"Bronze": "FFEDD5",
			"No Award": "FEE2E2"
		}
		
		for tier_name in ["Platinum", "Gold", "Silver", "Bronze", "No Award"]:
			cnt = awards_counts[tier_name]
			pct = f"{round((cnt / total_count) * 100, 1)}%" if total_count > 0 else "0.0%"
			
			ws_cover.cell(row=curr_row, column=2, value=tier_name).font = font_bold
			ws_cover.cell(row=curr_row, column=2).border = thin_border
			ws_cover.cell(row=curr_row, column=2).fill = PatternFill(start_color=tier_colors[tier_name], end_color=tier_colors[tier_name], fill_type="solid")
			
			ws_cover.cell(row=curr_row, column=3, value=cnt).font = font_regular
			ws_cover.cell(row=curr_row, column=3).border = thin_border
			ws_cover.cell(row=curr_row, column=3).alignment = Alignment(horizontal="right")
			
			ws_cover.cell(row=curr_row, column=4, value=pct).font = font_regular
			ws_cover.cell(row=curr_row, column=4).border = thin_border
			ws_cover.cell(row=curr_row, column=4).alignment = Alignment(horizontal="right")
			ws_cover.merge_cells(start_row=curr_row, start_column=4, end_row=curr_row, end_column=6)
			for col in range(5, 7):
				ws_cover.cell(row=curr_row, column=col).border = thin_border
			curr_row += 1

		if len(colleges) > 15:
			curr_row += 1
			ws_cover.cell(row=curr_row, column=2, value="* Detailed worksheets are generated for exports of up to 15 colleges. For larger batch reports, please consult the Consolidated Performance sheet.").font = Font(name="Calibri", size=9, italic=True, color="64748B")
			ws_cover.merge_cells(start_row=curr_row, start_column=2, end_row=curr_row, end_column=6)

		# Consolidated Sheet
		ws_cons = wb.create_sheet(title="Consolidated Performance")
		ws_cons.views.sheetView[0].showGridLines = True
		
		headers = [
			"S.No", "College Code", "College Name", "District", 
			"Affiliated University", "NAAC Grade", 
			"Score (Baseline)", "Score (Yr 1)", "Score (Yr 2)", "Score (Yr 3)",
			f"Score ({selected_year.upper()})", f"Tier ({selected_year.upper()})"
		] + [f"P-{i}" for i in range(1, 27)]
		
		for col_num, header_title in enumerate(headers, 1):
			cell = ws_cons.cell(row=1, column=col_num, value=header_title)
			cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
			cell.fill = navy_fill
			cell.alignment = Alignment(horizontal="center" if col_num not in [3, 5] else "left", vertical="center", wrap_text=True)
			cell.border = thin_border
			
		ws_cons.row_dimensions[1].height = 28

		for index, col_obj in enumerate(colleges, 1):
			row_num = index + 1
			p_user = principal_map.get(col_obj.id)
			plan = plan_map.get(p_user.id) if p_user else None
			
			s_baseline = calculate_normalized_score(plan, 'baseline')
			s_yr1 = calculate_normalized_score(plan, 'yr1')
			s_yr2 = calculate_normalized_score(plan, 'yr2')
			s_yr3 = calculate_normalized_score(plan, 'yr3')
			
			active_score = {
				'baseline': s_baseline,
				'yr1': s_yr1,
				'yr2': s_yr2,
				'yr3': s_yr3
			}[selected_year]
			active_tier = get_award(active_score)
			
			p_scores = []
			for i in range(1, 27):
				bm = benchmark_map.get(i)
				c_key = f"c{i}"
				val = plan.criteria_data.get(c_key, {}).get(selected_year) if plan and plan.criteria_data else None
				p_scores.append(get_param_score(val, bm) if bm else 0)
			
			row_data = [
				index,
				col_obj.code,
				col_obj.name,
				col_obj.district or 'Not Specified',
				col_obj.affiliated_university or 'Not Affiliated',
				col_obj.naac_grade or '—',
				s_baseline,
				s_yr1,
				s_yr2,
				s_yr3,
				active_score,
				active_tier
			] + p_scores
			
			for col_num, val in enumerate(row_data, 1):
				cell = ws_cons.cell(row=row_num, column=col_num, value=val)
				cell.font = font_regular
				cell.border = thin_border
				
				if col_num in [1, 2, 4, 6] or col_num > 12:
					cell.alignment = Alignment(horizontal="center")
				elif col_num in [3, 5]:
					cell.alignment = Alignment(horizontal="left")
				elif col_num in [7, 8, 9, 10, 11]:
					cell.alignment = Alignment(horizontal="right")
					cell.number_format = '#,##0'
				elif col_num == 12:
					cell.alignment = Alignment(horizontal="center")
					cell.fill = PatternFill(start_color=tier_colors[active_tier], end_color=tier_colors[active_tier], fill_type="solid")
					cell.font = font_bold


		ws_cons.freeze_panes = "A2"
		for col in ws_cons.columns:
			max_len = 0
			col_letter = get_column_letter(col[0].column)
			for cell in col:
				if cell.value:
					max_len = max(max_len, len(str(cell.value)))
			ws_cons.column_dimensions[col_letter].width = max(max_len + 3, 11)
		ws_cons.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{len(colleges) + 1}"

		# Detailed Sheets
		if len(colleges) <= 15:
			for col_obj in colleges:
				sheet_title = col_obj.code[:30]
				ws_detail = wb.create_sheet(title=sheet_title)
				ws_detail.views.sheetView[0].showGridLines = True
				
				p_user = principal_map.get(col_obj.id)
				plan = plan_map.get(p_user.id) if p_user else None
				
				ws_detail.merge_cells("A1:H1")
				ws_detail['A1'] = f"DETAILED PERFORMANCE AUDIT: {col_obj.name.upper()}"
				ws_detail['A1'].font = Font(name="Calibri", size=12, bold=True, color="FFFFFF")
				ws_detail['A1'].fill = navy_fill
				ws_detail['A1'].alignment = Alignment(horizontal="center", vertical="center")
				ws_detail.row_dimensions[1].height = 24
				
				details_meta = [
					("College Code", col_obj.code, "District", col_obj.district or '—'),
					("Affiliated Univ.", col_obj.affiliated_university or '—', "NAAC Grade", col_obj.naac_grade or '—'),
					("Status", plan.get_status_display() if plan else 'No Plan Created', "Selected Evaluation Year", selected_year.upper())
				]
				
				for r_idx, (l1, v1, l2, v2) in enumerate(details_meta, 3):
					ws_detail.cell(row=r_idx, column=1, value=l1).font = font_bold
					ws_detail.cell(row=r_idx, column=1).fill = gray_fill
					ws_detail.cell(row=r_idx, column=1).border = thin_border
					
					ws_detail.cell(row=r_idx, column=2, value=v1).font = font_regular
					ws_detail.cell(row=r_idx, column=2).border = thin_border
					ws_detail.merge_cells(start_row=r_idx, start_column=2, end_row=r_idx, end_column=4)
					for c in range(3, 5):
						ws_detail.cell(row=r_idx, column=c).border = thin_border
					
					ws_detail.cell(row=r_idx, column=5, value=l2).font = font_bold
					ws_detail.cell(row=r_idx, column=5).fill = gray_fill
					ws_detail.cell(row=r_idx, column=5).border = thin_border
					
					ws_detail.cell(row=r_idx, column=6, value=v2).font = font_regular
					ws_detail.cell(row=r_idx, column=6).border = thin_border
					ws_detail.merge_cells(start_row=r_idx, start_column=6, end_row=r_idx, end_column=8)
					for c in range(7, 9):
						ws_detail.cell(row=r_idx, column=c).border = thin_border
						
				detail_headers = [
					"Parameter", "Criteria / Description", "Benchmark Target", 
					"Baseline Value", "Year 1 Value", "Year 2 Value", "Year 3 Value", 
					f"Score ({selected_year.upper()})"
				]
				
				for col_num, h_text in enumerate(detail_headers, 1):
					cell = ws_detail.cell(row=7, column=col_num, value=h_text)
					cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
					cell.fill = amber_fill
					cell.border = thin_border
					cell.alignment = Alignment(horizontal="center" if col_num != 2 else "left", vertical="center", wrap_text=True)
					
				ws_detail.row_dimensions[7].height = 24
				
				for i in range(1, 27):
					row_idx = i + 7
					bm = benchmark_map.get(i)
					label = bm.label if bm else f"Parameter {i}"
					target_disp = bm.benchmark_display if bm else "—"
					
					c_key = f"c{i}"
					v_baseline = plan.criteria_data.get(c_key, {}).get('baseline') if plan and plan.criteria_data else None
					v_yr1 = plan.criteria_data.get(c_key, {}).get('yr1') if plan and plan.criteria_data else None
					v_yr2 = plan.criteria_data.get(c_key, {}).get('yr2') if plan and plan.criteria_data else None
					v_yr3 = plan.criteria_data.get(c_key, {}).get('yr3') if plan and plan.criteria_data else None
					
					active_val = {
						'baseline': v_baseline,
						'yr1': v_yr1,
						'yr2': v_yr2,
						'yr3': v_yr3
					}[selected_year]
					
					score = get_param_score(active_val, bm) if bm else 0
					
					ws_detail.cell(row=row_idx, column=1, value=f"P-{i}").font = font_bold
					ws_detail.cell(row=row_idx, column=1).alignment = Alignment(horizontal="center")
					
					ws_detail.cell(row=row_idx, column=2, value=label).font = font_regular
					ws_detail.cell(row=row_idx, column=2).alignment = Alignment(horizontal="left", wrap_text=True)
					
					ws_detail.cell(row=row_idx, column=3, value=target_disp).font = font_regular
					ws_detail.cell(row=row_idx, column=3).alignment = Alignment(horizontal="center")
					
					ws_detail.cell(row=row_idx, column=4, value=v_baseline if v_baseline is not None else "—").font = font_regular
					ws_detail.cell(row=row_idx, column=4).alignment = Alignment(horizontal="right")
					
					ws_detail.cell(row=row_idx, column=5, value=v_yr1 if v_yr1 is not None else "—").font = font_regular
					ws_detail.cell(row=row_idx, column=5).alignment = Alignment(horizontal="right")
					
					ws_detail.cell(row=row_idx, column=6, value=v_yr2 if v_yr2 is not None else "—").font = font_regular
					ws_detail.cell(row=row_idx, column=6).alignment = Alignment(horizontal="right")
					
					ws_detail.cell(row=row_idx, column=7, value=v_yr3 if v_yr3 is not None else "—").font = font_regular
					ws_detail.cell(row=row_idx, column=7).alignment = Alignment(horizontal="right")
					
					score_cell = ws_detail.cell(row=row_idx, column=8, value=score)
					score_cell.font = font_bold
					score_cell.alignment = Alignment(horizontal="center")
					
					if score == 8:
						score_cell.fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
					elif score == 0:
						score_cell.fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
						
					for c in range(1, 9):
						ws_detail.cell(row=row_idx, column=c).border = thin_border

				ws_detail.freeze_panes = "A8"
				ws_detail.column_dimensions['A'].width = 12
				ws_detail.column_dimensions['B'].width = 45
				ws_detail.column_dimensions['C'].width = 18
				for c in ['D', 'E', 'F', 'G', 'H']:
					ws_detail.column_dimensions[c].width = 14

		response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
		response['Content-Disposition'] = f'attachment; filename="Annual_Action_Plan_Audit_Report_{selected_year}.xlsx"'
		wb.save(response)
		return response

