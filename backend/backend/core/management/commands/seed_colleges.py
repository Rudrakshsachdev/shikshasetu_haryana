from django.core.management.base import BaseCommand
from core.models import College

class Command(BaseCommand):
    help = 'Seeds initial college explorer data to match frontend mock and district statistics'

    def handle(self, *args, **options):
        colleges_data = [
            {
                "name": "Pandit Jawaharlal Nehru Government College",
                "code": "pjn-gov-college-faridabad",
                "college_type": "government",
                "district": "Faridabad",
                "affiliated_university": "MDU Rohtak",
                "naac_grade": "A",
                "courses": ["B.A.", "B.Sc.", "M.Com."],
                "infrastructure": { "lab": True, "library": True, "auditorium": True, "smart": True, "incubator": False },
                "is_model_sanskriti": True,
                "is_verified": True,
                "website": "http://pjnfgc.ac.in",
                "established_year": 1971,
                "description": "One of the premier government institutions in Faridabad providing quality higher education."
            },
            {
                "name": "Government College for Women",
                "code": "gc-women-gurugram",
                "college_type": "government",
                "district": "Gurugram",
                "affiliated_university": "Gurugram University",
                "naac_grade": "A++",
                "courses": ["B.Tech", "BBA", "B.Sc."],
                "infrastructure": { "lab": True, "library": True, "auditorium": True, "smart": True, "incubator": True },
                "is_model_sanskriti": True,
                "is_verified": True,
                "website": "http://gcwggn.ac.in",
                "established_year": 1959,
                "description": "Leading women college in Gurugram offering modern courses in Science, Commerce, and Technology."
            },
            {
                "name": "Dyal Singh College",
                "code": "dyal-singh-karnal",
                "college_type": "aided",
                "district": "Karnal",
                "affiliated_university": "Kurukshetra University",
                "naac_grade": "A+",
                "courses": ["B.A.", "B.Sc.", "B.Com."],
                "infrastructure": { "lab": True, "library": True, "auditorium": False, "smart": True, "incubator": False },
                "is_model_sanskriti": False,
                "is_verified": True,
                "website": "http://dsckarnal.org",
                "established_year": 1910,
                "description": "A heritage college in Karnal known for academic rigor and excellent sports infrastructure."
            },
            {
                "name": "Aggarwal College",
                "code": "aggarwal-college-faridabad",
                "college_type": "private",
                "district": "Faridabad",
                "affiliated_university": "MDU Rohtak",
                "naac_grade": "B++",
                "courses": ["BCA", "B.Com.", "M.A."],
                "infrastructure": { "lab": True, "library": True, "auditorium": True, "smart": False, "incubator": True },
                "is_model_sanskriti": False,
                "is_verified": False,
                "website": "http://aggarwalcollege.org",
                "established_year": 1971,
                "description": "A private affiliated college focusing on skill-based education and incubation support."
            },
            {
                "name": "RKSD College",
                "code": "rksd-college-kaithal",
                "college_type": "aided",
                "district": "Kaithal",
                "affiliated_university": "Kurukshetra University",
                "naac_grade": "B+",
                "courses": ["B.A.", "B.Sc.", "M.Sc."],
                "infrastructure": { "lab": True, "library": True, "auditorium": True, "smart": True, "incubator": False },
                "is_model_sanskriti": False,
                "is_verified": True,
                "website": "http://rksdcollege.com",
                "established_year": 1954,
                "description": "A premier grant-in-aid college catering to rural student populations in Kaithal district."
            },
            {
                "name": "Government Post Graduate College",
                "code": "gpg-college-hisar",
                "college_type": "government",
                "district": "Hisar",
                "affiliated_university": "GJU Hisar",
                "naac_grade": "A",
                "courses": ["B.A.", "B.Sc.", "M.A."],
                "infrastructure": { "lab": True, "library": True, "auditorium": True, "smart": True, "incubator": True },
                "is_model_sanskriti": True,
                "is_verified": False,
                "website": "http://gcwhisar.org",
                "established_year": 1950,
                "description": "One of the largest PG colleges in Western Haryana providing vast arts and science courses."
            }
        ]

        self.stdout.write("Seeding colleges...")
        for data in colleges_data:
            # We want to create or update
            college, created = College.objects.update_or_create(
                code=data["code"],
                defaults=data
            )
            action = "Created" if created else "Updated"
            self.stdout.write(self.style.SUCCESS(f"{action} {college.name}"))

        self.stdout.write(self.style.SUCCESS("All colleges seeded successfully!"))
