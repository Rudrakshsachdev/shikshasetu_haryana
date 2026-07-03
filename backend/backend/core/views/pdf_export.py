import io
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from core.models import College, User, ActionPlanBenchmark, AnnualActionPlan
from core.views.permissions import IsAdminRole
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

class AnnualActionPlanPDFExportView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		colleges_param = request.query_params.get('colleges', 'all')
		selected_year = request.query_params.get('year', 'yr3')

		colleges_qs = College.objects.filter(is_active=True).order_by('name')
		if colleges_param != 'all':
			codes = [c.strip() for c in colleges_param.split(',') if c.strip()]
			colleges_qs = colleges_qs.filter(code__in=codes)

		colleges = list(colleges_qs)
		if not colleges:
			return HttpResponse("No colleges found for export.", status=400)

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

		# Setup Reportlab Document
		buffer = io.BytesIO()
		doc = SimpleDocTemplate(
			buffer,
			pagesize=landscape(letter) if selected_year == 'all' else letter,
			rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36
		)

		styles_sheet = getSampleStyleSheet()
		
		# Define Custom Styles
		title_style = ParagraphStyle(
			name='ReportTitle',
			parent=styles_sheet['Heading1'],
			fontName='Helvetica-Bold',
			fontSize=18,
			textColor=colors.HexColor('#1E3A8A'),
			spaceAfter=6
		)
		
		subtitle_style = ParagraphStyle(
			name='ReportSubtitle',
			parent=styles_sheet['Normal'],
			fontName='Helvetica-Oblique',
			fontSize=10,
			textColor=colors.HexColor('#475569'),
			spaceAfter=15
		)

		h2_style = ParagraphStyle(
			name='ReportH2',
			parent=styles_sheet['Heading2'],
			fontName='Helvetica-Bold',
			fontSize=12,
			textColor=colors.HexColor('#1E3A8A'),
			spaceBefore=10,
			spaceAfter=8
		)

		cell_style = ParagraphStyle(
			name='TableCell',
			parent=styles_sheet['Normal'],
			fontName='Helvetica',
			fontSize=9,
			textColor=colors.HexColor('#334155')
		)

		cell_bold_style = ParagraphStyle(
			name='TableCellBold',
			parent=cell_style,
			fontName='Helvetica-Bold'
		)

		story = []

		# Add Headers
		story.append(Paragraph("SHIKSHA SETU - HARYANA", title_style))
		story.append(Paragraph("Department of Higher Education, Government of Haryana", subtitle_style))
		story.append(Spacer(1, 10))

		# Add Section
		story.append(Paragraph("ANNUAL ACTION PLAN AUDIT REPORT", h2_style))

		# Metadata Block
		metadata_data = [
			[Paragraph("Generated On", cell_bold_style), Paragraph(timezone.now().strftime("%Y-%m-%d %H:%M:%S"), cell_style)],
			[Paragraph("Academic Year", cell_bold_style), Paragraph("AY 2026-27", cell_style)],
			[Paragraph("Evaluation Year", cell_bold_style), Paragraph(selected_year.upper(), cell_style)],
			[Paragraph("Export Scope", cell_bold_style), Paragraph(f"Single College" if len(colleges) == 1 else (f"Selected Colleges ({len(colleges)})" if colleges_param != 'all' else "All Colleges"), cell_style)]
		]
		
		meta_table = Table(metadata_data, colWidths=[120, 300])
		meta_table.setStyle(TableStyle([
			('BACKGROUND', (0,0), (0,-1), colors.HexColor('#F1F5F9')),
			('ALIGN', (0,0), (-1,-1), 'LEFT'),
			('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
			('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
			('TOPPADDING', (0,0), (-1,-1), 6),
			('BOTTOMPADDING', (0,0), (-1,-1), 6),
		]))
		story.append(meta_table)
		story.append(Spacer(1, 20))

		# Generate list of colleges and scores
		if selected_year == 'all':
			# Historical columns
			headers = [
				Paragraph("S.No", cell_bold_style),
				Paragraph("College Code", cell_bold_style),
				Paragraph("College Name", cell_bold_style),
				Paragraph("District", cell_bold_style),
				Paragraph("Baseline Score", cell_bold_style),
				Paragraph("Yr 1 Score", cell_bold_style),
				Paragraph("Yr 2 Score", cell_bold_style),
				Paragraph("Yr 3 Score", cell_bold_style),
				Paragraph("Award (Yr 3)", cell_bold_style)
			]
			
			table_rows = [headers]
			for idx, col in enumerate(colleges, 1):
				p_user = principal_map.get(col.id)
				plan = plan_map.get(p_user.id) if p_user else None
				s_base = calculate_normalized_score(plan, 'baseline')
				s_y1 = calculate_normalized_score(plan, 'yr1')
				s_y2 = calculate_normalized_score(plan, 'yr2')
				s_y3 = calculate_normalized_score(plan, 'yr3')
				award = get_award(s_y3)

				table_rows.append([
					Paragraph(str(idx), cell_style),
					Paragraph(col.code, cell_style),
					Paragraph(col.name, cell_style),
					Paragraph(col.district or "N/A", cell_style),
					Paragraph(f"{s_base}%", cell_style),
					Paragraph(f"{s_y1}%", cell_style),
					Paragraph(f"{s_y2}%", cell_style),
					Paragraph(f"{s_y3}%", cell_style),
					Paragraph(award, cell_bold_style)
				])
			
			# Setup landscape table widths
			col_widths = [30, 80, 240, 80, 60, 60, 60, 60, 80]
		else:
			# Single Year columns
			headers = [
				Paragraph("S.No", cell_bold_style),
				Paragraph("College Code", cell_bold_style),
				Paragraph("College Name", cell_bold_style),
				Paragraph("District", cell_bold_style),
				Paragraph("NAAC Grade", cell_bold_style),
				Paragraph("Score %", cell_bold_style),
				Paragraph("Award Tier", cell_bold_style)
			]
			
			table_rows = [headers]
			for idx, col in enumerate(colleges, 1):
				p_user = principal_map.get(col.id)
				plan = plan_map.get(p_user.id) if p_user else None
				score = calculate_normalized_score(plan, selected_year)
				award = get_award(score)

				table_rows.append([
					Paragraph(str(idx), cell_style),
					Paragraph(col.code, cell_style),
					Paragraph(col.name, cell_style),
					Paragraph(col.district or "N/A", cell_style),
					Paragraph(col.naac_grade or "N/A", cell_style),
					Paragraph(f"{score}%", cell_style),
					Paragraph(award, cell_bold_style)
				])
			
			# Setup portrait table widths
			col_widths = [30, 80, 240, 80, 80, 50, 80]

		data_table = Table(table_rows, colWidths=col_widths)
		
		# Table styling
		table_style = [
			('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E3A8A')),
			('TEXTCOLOR', (0,0), (-1,0), colors.white),
			('ALIGN', (0,0), (-1,-1), 'LEFT'),
			('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
			('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
			('TOPPADDING', (0,0), (-1,-1), 8),
			('BOTTOMPADDING', (0,0), (-1,-1), 8),
		]
		
		# Make header text white
		for i in range(len(headers)):
			table_style.append(('TEXTCOLOR', (i, 0), (i, 0), colors.white))
			
		data_table.setStyle(TableStyle(table_style))
		story.append(data_table)

		doc.build(story)
		
		pdf_data = buffer.getvalue()
		buffer.close()

		response = HttpResponse(pdf_data, content_type='application/pdf')
		response['Content-Disposition'] = f'attachment; filename="Annual_Action_Plan_Audit_Report.pdf"'
		return response
