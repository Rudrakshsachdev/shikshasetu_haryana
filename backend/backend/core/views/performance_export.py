import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from core.models import College, User, ActionPlanBenchmark, AnnualActionPlan
from core.views.permissions import IsAdminRole
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

class InstitutionalPerformanceExportView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		format_type = request.query_params.get('export_format', 'excel')
		selected_year = request.query_params.get('year', 'yr3')
		district = request.query_params.get('district', 'all')
		college_type = request.query_params.get('type', 'all')
		search_query = request.query_params.get('search', '')
		colleges_param = request.query_params.get('colleges', 'all')

		# Filter colleges
		colleges_qs = College.objects.filter(is_active=True).order_by('name')
		if colleges_param != 'all':
			codes = [c.strip() for c in colleges_param.split(',') if c.strip()]
			colleges_qs = colleges_qs.filter(code__in=codes)
		if district != 'all':
			colleges_qs = colleges_qs.filter(district=district)
		if college_type != 'all':
			colleges_qs = colleges_qs.filter(college_type=college_type)
		if search_query:
			colleges_qs = colleges_qs.filter(name__icontains=search_query) | colleges_qs.filter(code__icontains=search_query)

		colleges = list(colleges_qs)
		if not colleges:
			return HttpResponse("No colleges found for export.", status=400)

		benchmarks = list(ActionPlanBenchmark.objects.filter(is_active=True).order_by('criteria_id'))
		benchmark_map = {b.criteria_id: b for b in benchmarks}

		principals = User.objects.filter(role=User.Role.PRINCIPAL, college__in=colleges)
		principal_map = {p.college_id: p for p in principals}

		plans = AnnualActionPlan.objects.filter(college_user__in=principals)
		plan_map = {plan.college_user_id: plan for plan in plans}

		# Short names dictionary for clean column headers
		SHORT_NAMES = {
			1: 'Enrollment Headcount',
			2: 'Programmes Offered',
			3: 'Value-added Progs',
			4: 'MOOCs Enrolled %',
			5: 'Internships/Projects %',
			6: 'Enrolment Rate %',
			7: 'Reserved Filled %',
			8: 'Student-Teacher Ratio',
			9: 'Teachers vs Sanctioned',
			10: 'NET/Ph.D Teachers %',
			11: 'Student Pass %',
			12: 'Research Grants',
			13: 'Workshops Conducted',
			14: 'UGC Papers/Teacher',
			15: 'Books/Chapters',
			16: 'Outreach Programs',
			17: 'MoUs & Linkages',
			18: 'Student-Computer Ratio',
			19: 'Scholarships %',
			20: 'Career Counseling %',
			21: 'Placement Rate %',
			22: 'Exams Qualified %',
			23: 'Sports Awards',
			24: 'Sports Participation',
			25: 'Conference Support %',
			26: 'Staff FDP Training %'
		}

		def clean_val(val):
			if val is None or val == '':
				return None
			val_str = str(val).replace('%', '').replace(':', '').strip()
			try:
				return float(val_str)
			except ValueError:
				return None

		def evaluate_compliance(value, benchmark):
			if value is None or value == '' or value == 'N/A':
				return 'empty'
			num_val = clean_val(value)
			target = clean_val(benchmark.benchmark_value)
			if num_val is None or target is None:
				return 'empty'
			
			b_type = benchmark.benchmark_type
			if b_type in ['gte', 'exact', 'eq']:
				if num_val >= target:
					return 'met'
				if num_val >= 0.9 * target:
					return 'approaching'
				return 'failed'
			elif b_type in ['lte', 'lt']:
				if num_val <= target:
					return 'met'
				if num_val <= 1.1 * target:
					return 'approaching'
				return 'failed'
			return 'empty'

		def get_formatted_target(b):
			if not b or b.benchmark_value is None: return ""
			val = float(b.benchmark_value)
			val_str = f"{int(val)}" if val % 1 == 0 else f"{val}"
			if b.unit == '%':
				return f"{val_str}%"
			if b.unit == 'ratio':
				return f"{val_str}:1"
			if b.unit == 'lakhs':
				return f"{val_str}L"
			return val_str

		def format_display_val(val, unit):
			if val is None or val == '':
				return 'N/A'
			if unit == '%':
				return f"{val}%"
			if unit == 'ratio':
				return f"{val}:1"
			return str(val)

		def get_college_compliance_row(college, year):
			p_user = principal_map.get(college.id)
			plan = plan_map.get(p_user.id) if p_user else None
			
			met_count = 0
			total_available = 0
			row_cells = {}
			
			for b in benchmarks:
				c_key = f"c{b.criteria_id}"
				raw_val = plan.criteria_data.get(c_key, {}).get(year) if plan and plan.criteria_data else None
				status = evaluate_compliance(raw_val, b)
				
				row_cells[b.criteria_id] = {
					'value': format_display_val(raw_val, b.unit),
					'status': status,
					'raw': raw_val
				}
				if status != 'empty':
					total_available += 1
					if status == 'met':
						met_count += 1
			
			compliance_pct = round((met_count / total_available) * 100) if total_available > 0 else 0
			return row_cells, compliance_pct

		# ─────────────────────────────────────────────────────────────
		# EXCEL EXPORT GENERATION
		# ─────────────────────────────────────────────────────────────
		if format_type == 'excel':
			wb = openpyxl.Workbook()
			# Remove default sheet
			default_sheet = wb.active
			wb.remove(default_sheet)

			years_to_export = ['baseline', 'yr1', 'yr2', 'yr3'] if selected_year == 'all' else [selected_year]

			# Colors
			navy_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
			gray_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
			green_fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid") # Met
			yellow_fill = PatternFill(start_color="FEF9C3", end_color="FEF9C3", fill_type="solid") # Approaching
			red_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid") # Failed
			
			font_header = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
			font_bold = Font(name="Calibri", size=11, bold=True)
			font_regular = Font(name="Calibri", size=11)
			
			thin_border = Border(
				left=Side(style='thin', color='CBD5E1'),
				right=Side(style='thin', color='CBD5E1'),
				top=Side(style='thin', color='CBD5E1'),
				bottom=Side(style='thin', color='CBD5E1')
			)

			for yr in years_to_export:
				ws = wb.create_sheet(title=f"Compliance Grid ({yr.upper()})")
				ws.views.sheetView[0].showGridLines = True

				# Headers
				headers = ["S.No", "College Code", "College Name", "District", "College Type"]
				for b in benchmarks:
					t_val = get_formatted_target(b)
					label = f"C{b.criteria_id} ({t_val})" if t_val else f"C{b.criteria_id}"
					headers.append(label)
				headers.append("Overall Compliance (%)")

				# Write Headers
				for col_num, h_val in enumerate(headers, 1):
					cell = ws.cell(row=1, column=col_num, value=h_val)
					cell.font = font_header
					cell.fill = navy_fill
					cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
					cell.border = thin_border
				
				ws.row_dimensions[1].height = 36

				# Write Data
				for idx, col in enumerate(colleges, 1):
					row_num = idx + 1
					row_cells, comp_pct = get_college_compliance_row(col, yr)

					# Basic Details
					ws.cell(row=row_num, column=1, value=idx).alignment = Alignment(horizontal="center")
					ws.cell(row=row_num, column=2, value=col.code).alignment = Alignment(horizontal="center")
					ws.cell(row=row_num, column=3, value=col.name).alignment = Alignment(horizontal="left")
					ws.cell(row=row_num, column=4, value=col.district or "N/A").alignment = Alignment(horizontal="left")
					ws.cell(row=row_num, column=5, value=col.get_college_type_display() if col.college_type else "N/A").alignment = Alignment(horizontal="left")

					for c in range(1, 6):
						cell = ws.cell(row=row_num, column=c)
						cell.font = font_regular
						cell.border = thin_border

					# Metrics
					col_ptr = 6
					for b in benchmarks:
						cell_data = row_cells[b.criteria_id]
						cell = ws.cell(row=row_num, column=col_ptr, value=cell_data['value'])
						cell.font = font_regular
						cell.border = thin_border
						cell.alignment = Alignment(horizontal="center")

						# Apply color-coding based on compliance status
						status = cell_data['status']
						if status == 'met':
							cell.fill = green_fill
						elif status == 'approaching':
							cell.fill = yellow_fill
						elif status == 'failed':
							cell.fill = red_fill
						
						col_ptr += 1

					# Compliance Score
					comp_cell = ws.cell(row=row_num, column=col_ptr, value=f"{comp_pct}%")
					comp_cell.font = font_bold
					comp_cell.border = thin_border
					comp_cell.alignment = Alignment(horizontal="center")
					comp_cell.fill = gray_fill

					ws.row_dimensions[row_num].height = 24

				# Auto fit widths
				for col in ws.columns:
					max_len = 0
					col_letter = get_column_letter(col[0].column)
					for cell in col:
						if cell.value:
							max_len = max(max_len, len(str(cell.value)))
					ws.column_dimensions[col_letter].width = max(max_len + 3, 11)

			buffer = io.BytesIO()
			wb.save(buffer)
			excel_data = buffer.getvalue()
			buffer.close()

			response = HttpResponse(excel_data, content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
			response['Content-Disposition'] = f'attachment; filename="Statewide_Institutional_Performance_Report.xlsx"'
			return response

		# ─────────────────────────────────────────────────────────────
		# PDF EXPORT GENERATION
		# ─────────────────────────────────────────────────────────────
		else:
			buffer = io.BytesIO()
			doc = SimpleDocTemplate(
				buffer,
				pagesize=letter,
				rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36
			)

			styles_sheet = getSampleStyleSheet()
			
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

			# Headers
			story.append(Paragraph("SHIKSHA SETU - HARYANA", title_style))
			story.append(Paragraph("Department of Higher Education, Government of Haryana", subtitle_style))
			story.append(Spacer(1, 10))
			story.append(Paragraph("STATEWIDE INSTITUTIONAL PERFORMANCE AUDIT REPORT", h2_style))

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

			# 1. SUMMARY PAGE TABLE
			story.append(Paragraph("Performance Summary Table", h2_style))
			headers = [
				Paragraph("S.No", cell_bold_style),
				Paragraph("College Code", cell_bold_style),
				Paragraph("College Name", cell_bold_style),
				Paragraph("District", cell_bold_style),
				Paragraph("Compliance Score (%)", cell_bold_style)
			]
			
			table_rows = [headers]
			
			# We calculate and display single/all years overall compliance
			for idx, col in enumerate(colleges, 1):
				_, comp_pct = get_college_compliance_row(col, 'yr3' if selected_year == 'all' else selected_year)
				table_rows.append([
					Paragraph(str(idx), cell_style),
					Paragraph(col.code, cell_style),
					Paragraph(col.name, cell_style),
					Paragraph(col.district or "N/A", cell_style),
					Paragraph(f"{comp_pct}%", cell_bold_style)
				])

			summary_table = Table(table_rows, colWidths=[30, 80, 260, 90, 80])
			summary_table.setStyle(TableStyle([
				('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E3A8A')),
				('TEXTCOLOR', (0,0), (-1,0), colors.white),
				('ALIGN', (0,0), (-1,-1), 'LEFT'),
				('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
				('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
				('TOPPADDING', (0,0), (-1,-1), 6),
				('BOTTOMPADDING', (0,0), (-1,-1), 6),
			]))
			story.append(summary_table)

			# 2. DETAILED BREAKDOWN PAGE PER COLLEGE
			for col in colleges:
				story.append(PageBreak())
				story.append(Paragraph(f"Compliance Audit Profile: {col.name} ({col.code})", title_style))
				story.append(Paragraph(f"District: {col.district}  |  Type: {col.get_college_type_display() if col.college_type else 'N/A'}", subtitle_style))
				
				years_list = ['baseline', 'yr1', 'yr2', 'yr3'] if selected_year == 'all' else [selected_year]
				
				for yr in years_list:
					row_cells, comp_pct = get_college_compliance_row(col, yr)
					story.append(Paragraph(f"Evaluation Cycle: {yr.upper()} (Overall Compliance: {comp_pct}%)", h2_style))
					
					detail_headers = [
						Paragraph("ID", cell_bold_style),
						Paragraph("Parameter Label", cell_bold_style),
						Paragraph("Target Benchmark", cell_bold_style),
						Paragraph("Actual Value", cell_bold_style),
						Paragraph("Status", cell_bold_style)
					]
					detail_rows = [detail_headers]
					
					for b in benchmarks:
						cell_data = row_cells[b.criteria_id]
						status_str = cell_data['status'].upper()
						
						status_para = Paragraph(status_str, cell_bold_style)
						if cell_data['status'] == 'met':
							status_para = Paragraph(f"<font color='#16a34a'><b>MET</b></font>", cell_style)
						elif cell_data['status'] == 'approaching':
							status_para = Paragraph(f"<font color='#d97706'><b>APPROACHING</b></font>", cell_style)
						elif cell_data['status'] == 'failed':
							status_para = Paragraph(f"<font color='#dc2626'><b>BELOW TARGET</b></font>", cell_style)
						else:
							status_para = Paragraph("<font color='#64748b'><b>NO DATA</b></font>", cell_style)

						detail_rows.append([
							Paragraph(f"C{b.criteria_id}", cell_style),
							Paragraph(SHORT_NAMES.get(b.criteria_id, b.label), cell_style),
							Paragraph(get_formatted_target(b), cell_style),
							Paragraph(cell_data['value'], cell_style),
							status_para
						])

					detail_table = Table(detail_rows, colWidths=[30, 230, 90, 90, 100])
					detail_table.setStyle(TableStyle([
						('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
						('ALIGN', (0,0), (-1,-1), 'LEFT'),
						('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
						('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
						('TOPPADDING', (0,0), (-1,-1), 4),
						('BOTTOMPADDING', (0,0), (-1,-1), 4),
					]))
					story.append(detail_table)
					story.append(Spacer(1, 10))

			doc.build(story)
			
			pdf_data = buffer.getvalue()
			buffer.close()

			response = HttpResponse(pdf_data, content_type='application/pdf')
			response['Content-Disposition'] = f'attachment; filename="Institutional_Performance_Report.pdf"'
			return response
