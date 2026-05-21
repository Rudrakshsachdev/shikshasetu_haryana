from django.db import migrations

def seed_benchmarks(apps, schema_editor):
	ActionPlanBenchmark = apps.get_model('core', 'ActionPlanBenchmark')

	benchmarks = [
		{ "criteria_id": 1,  "label": "Number of Students Enrolled per Year",                       "benchmark_value": 3000, "benchmark_type": "exact", "benchmark_display": "= 3000",   "unit": "count",  "helper_text": "Enter total annual student headcount",                                              "is_ratio": False },
		{ "criteria_id": 2,  "label": "Programmes/Disciplines Offered per Academic Session",         "benchmark_value": 4,    "benchmark_type": "gte",   "benchmark_display": ">= 4",     "unit": "count",  "helper_text": "Count distinct streams e.g. Arts, Science, Commerce, Engineering",                   "is_ratio": False },
		{ "criteria_id": 3,  "label": "Add-on / Certificate / Value-added / MOOC Programs (5 yrs)", "benchmark_value": 25,   "benchmark_type": "gte",   "benchmark_display": ">= 25",    "unit": "count",  "helper_text": "Total count of programs offered or facilitated over 5 years",                        "is_ratio": False },
		{ "criteria_id": 4,  "label": "Students Enrolled in Add-on / MOOC Programs (%)",            "benchmark_value": 50,   "benchmark_type": "gte",   "benchmark_display": ">= 50%",   "unit": "%",      "helper_text": "Percentage of total students who completed at least one such program",                 "is_ratio": False },
		{ "criteria_id": 5,  "label": "Students in Internships / Field Work / Projects (%)",        "benchmark_value": 35,   "benchmark_type": "gte",   "benchmark_display": ">= 35%",   "unit": "%",      "helper_text": "Percentage for the latest completed academic year only",                              "is_ratio": False },
		{ "criteria_id": 6,  "label": "Enrolment Percentage",                                        "benchmark_value": 80,   "benchmark_type": "gte",   "benchmark_display": ">= 80%",   "unit": "%",      "helper_text": "Seats filled divided by total seats available",                                        "is_ratio": False },
		{ "criteria_id": 7,  "label": "Reserved Category Seats Filled (%)",                          "benchmark_value": 80,   "benchmark_type": "gte",   "benchmark_display": ">= 80%",   "unit": "%",      "helper_text": "SC/ST/OBC reserved seats filled, exclusive of supernumerary seats",                    "is_ratio": False },
		{ "criteria_id": 8,  "label": "Student-Full-Time Teacher Ratio",                             "benchmark_value": 20,   "benchmark_type": "lt",    "benchmark_display": "< 20:1",   "unit": "ratio",  "helper_text": "Enter left-side number only e.g. enter 18 for 18:1. Lower is better.",               "is_ratio": True  },
		{ "criteria_id": 9,  "label": "Full-Time Teachers vs Sanctioned Posts (%)",                  "benchmark_value": 75,   "benchmark_type": "gte",   "benchmark_display": ">= 75%",   "unit": "%",      "helper_text": "Full-time teachers filled divided by total sanctioned posts",                          "is_ratio": False },
		{ "criteria_id": 10, "label": "Full-Time Teachers with NET/SET/Ph.D or Higher (%)",          "benchmark_value": 75,   "benchmark_type": "gte",   "benchmark_display": ">= 75%",   "unit": "%",      "helper_text": "Count only highest qualification per teacher",                                         "is_ratio": False },
		{ "criteria_id": 11, "label": "Pass Percentage of Students (5 yrs)",                        "benchmark_value": 90,   "benchmark_type": "gte",   "benchmark_display": ">= 90%",   "unit": "%",      "helper_text": "Average pass percentage across last 5 academic years",                                 "is_ratio": False },
		{ "criteria_id": 12, "label": "Research Grants Received in INR Lakhs (5 yrs)",              "benchmark_value": 15,   "benchmark_type": "gte",   "benchmark_display": ">= 15",    "unit": "lakhs",  "helper_text": "Total grants from government and non-government agencies",                             "is_ratio": False },
		{ "criteria_id": 13, "label": "Workshops / Seminars / Conferences Conducted (5 yrs)",       "benchmark_value": 40,   "benchmark_type": "gte",   "benchmark_display": ">= 40",    "unit": "count",  "helper_text": "Include Research Methodology, IPR, Entrepreneurship events",                          "is_ratio": False },
		{ "criteria_id": 14, "label": "Research Papers per Teacher UGC CARE List (5 yrs)",          "benchmark_value": 10,   "benchmark_type": "gte",   "benchmark_display": ">= 10",    "unit": "count",  "helper_text": "Total papers divided by number of full-time teachers",                                "is_ratio": False },
		{ "criteria_id": 15, "label": "Books / Chapters / Conference Papers per Teacher (5 yrs)",   "benchmark_value": 10,   "benchmark_type": "gte",   "benchmark_display": ">= 10",    "unit": "count",  "helper_text": "Total publications divided by number of full-time teachers",                           "is_ratio": False },
		{ "criteria_id": 16, "label": "Extension and Outreach Programs NSS/NCC etc (5 yrs)",        "benchmark_value": 40,   "benchmark_type": "gte",   "benchmark_display": ">= 40",    "unit": "count",  "helper_text": "Include Swachh Bharat, AIDS awareness, NGO and industry collaborations",              "is_ratio": False },
		{ "criteria_id": 17, "label": "MoUs / Collaborations / Linkages (5 yrs)",                   "benchmark_value": 20,   "benchmark_type": "gte",   "benchmark_display": ">= 20",    "unit": "count",  "helper_text": "Active MoUs for student/faculty exchange, internships, research",                     "is_ratio": False },
		{ "criteria_id": 18, "label": "Student-Computer Ratio",                                      "benchmark_value": 5,    "benchmark_type": "lte",   "benchmark_display": "<= 5:1",   "unit": "ratio",  "helper_text": "Enter left-side number only e.g. enter 4 for 4:1. Lower is better.",                "is_ratio": True  },
		{ "criteria_id": 19, "label": "Students Benefited by Scholarships / Freeships (%)",         "benchmark_value": 70,   "benchmark_type": "gte",   "benchmark_display": ">= 70%",   "unit": "%",      "helper_text": "From government, NGO, or individual philanthropist sources",                          "is_ratio": False },
		{ "criteria_id": 20, "label": "Students Benefited by Career Counseling / Exam Guidance (%)", "benchmark_value": 40,  "benchmark_type": "gte",   "benchmark_display": ">= 40%",   "unit": "%",      "helper_text": "Guidance for competitive exams or career counseling sessions",                        "is_ratio": False },
		{ "criteria_id": 21, "label": "Placement / Progression to Higher Education (%)",            "benchmark_value": 60,   "benchmark_type": "gte",   "benchmark_display": ">= 60%",   "unit": "%",      "helper_text": "Outgoing students placed in jobs or enrolled in higher education",                    "is_ratio": False },
		{ "criteria_id": 22, "label": "Students Qualifying State/National/International Exams (%)", "benchmark_value": 10,   "benchmark_type": "gte",   "benchmark_display": ">= 10%",   "unit": "%",      "helper_text": "JAM, CLAT, GATE, GMAT, CAT, GRE, TOEFL, Civil Services etc.",                       "is_ratio": False },
		{ "criteria_id": 23, "label": "Awards / Medals in Sports and Cultural Activities (5 yrs)",  "benchmark_value": 30,   "benchmark_type": "gte",   "benchmark_display": ">= 30",    "unit": "count",  "helper_text": "University/state/national/international level. Team event counts as one.",            "is_ratio": False },
		{ "criteria_id": 24, "label": "Participation in Sports and Cultural Programs (5 yrs)",      "benchmark_value": 30,   "benchmark_type": "gte",   "benchmark_display": ">= 30",    "unit": "count",  "helper_text": "Average number of events participated in, organized by any institution",              "is_ratio": False },
		{ "criteria_id": 25, "label": "Teachers Supported to Attend Conferences (%)",               "benchmark_value": 50,   "benchmark_type": "gte",   "benchmark_display": ">= 50%",   "unit": "%",      "helper_text": "Financial support for conferences, workshops, or professional body membership",        "is_ratio": False },
		{ "criteria_id": 26, "label": "Staff Participating in FDP / Professional Training (%)",     "benchmark_value": 50,   "benchmark_type": "gte",   "benchmark_display": ">= 50%",   "unit": "%",      "helper_text": "Both teaching and non-teaching staff across all training types",                      "is_ratio": False },
	]

	for bm in benchmarks:
		ActionPlanBenchmark.objects.update_or_create(
			criteria_id=bm['criteria_id'],
			defaults={
				'label': bm['label'],
				'benchmark_value': bm['benchmark_value'],
				'benchmark_type': bm['benchmark_type'],
				'benchmark_display': bm['benchmark_display'],
				'unit': bm['unit'],
				'helper_text': bm['helper_text'],
				'is_ratio': bm['is_ratio'],
				'is_active': True,
			}
		)

def remove_benchmarks(apps, schema_editor):
	ActionPlanBenchmark = apps.get_model('core', 'ActionPlanBenchmark')
	ActionPlanBenchmark.objects.all().delete()

class Migration(migrations.Migration):
	dependencies = [
		('core', '0011_actionplanbenchmark'),
	]

	operations = [
		migrations.RunPython(seed_benchmarks, reverse_code=remove_benchmarks),
	]
