from django.core.management.base import BaseCommand
from core.models import User, College

class Command(BaseCommand):
    help = 'Creates principal login credentials for the requested official college emails'

    def handle(self, *args, **options):
        email_college_map = [
            ("gcambalacantt@rediffmail.com", "Government College, Ambala Cantt", "Ambala", "gc-ambala-cantt"),
            ("gckaithal@gmail.com", "Dr. B. R. Ambedkar Government College, Kaithal", "Kaithal", "dr-br-ambedkar-gc-kaithal"),
            ("gckarnal@gmail.com", "Government College, Karnal", "Karnal", "gc-karnal"),
            ("gcgkurukshetra@gmail.com", "Government Girls College, Kurukshetra", "Kurukshetra", "ggc-kurukshetra"),
            ("gc1_panchkula@yahoo.in", "Government College, Panchkula", "Panchkula", "gc-panchkula"),
            ("gcpanipat18@gmail.com", "DBG Government College, Panipat", "Panipat", "dbg-gc-panipat"),
            ("gcchhachhrauliinformation@gmail.com", "Government College, Chhachhrauli", "Yamunanagar", "gc-chhachhrauli"),
            ("gcfaridabadinformation@gmail.com", "Government College, Faridabad", "Faridabad", "gc-faridabad"),
            ("gcjhajjar.he-hry@gov.in", "Government College, Jhajjar", "Jhajjar", "gc-jhajjar"),
            ("principalj902@gmail.com", "Government Post Graduate Nehru College, Jhajjar", "Jhajjar", "gpg-nehru-college-jhajjar"),
            ("gcpalwal@yahoo.com", "Government College, Palwal", "Palwal", "gc-palwal"),
            ("palwalgc@gmail.com", "Government College, Palwal", "Palwal", "gc-palwal"),
            ("nrsrohtak@gmail.com", "Government College, Rohtak", "Rohtak", "gc-rohtak"),
            ("gcbhiwani@gmail.com", "Government College, Bhiwani", "Bhiwani", "gc-bhiwani"),
            ("gcwbadhra@gmail.com", "Government College for Women, Badhra", "Charkhi Dadri", "gcw-badhra"),
            ("govt.gcwbhoriakalan@gmail.com", "Government College for Women, Bhoria Kalan (Fatehabad)", "Fatehabad", "gcw-bhoria-kalan-fatehabad"),
            ("gncsrs@yahoo.com", "Government College, Sirsa", "Sirsa", "gc-sirsa"),
            ("gc_jind@yahoo.co.in", "Government College, Jind", "Jind", "gc-jind"),
            ("dgcgurgaon@gmail.com", "Dronacharya Government College, Gurugram", "Gurugram", "dronacharya-gc-gurugram"),
            ("gcnagina@gmail.com", "Government College, Nagina", "Nuh", "gc-nagina"),
            ("govt.gchisar@gmail.com", "Government College, Hisar", "Hisar", "gc-hisar"),
            ("gchisar1950@gmail.com", "Government College, Hisar", "Hisar", "gc-hisar"),
            ("principal.gcnnl@gmail.com", "Government College, Narnaul", "Mahendragarh", "gc-narnaul"),
            ("gcwrewari@gmail.com", "Government College for Women, Rewari", "Rewari", "gcw-rewari"),
            ("gcwgohana81@gmail.com", "Government College for Women, Gohana", "Sonipat", "gcw-gohana"),
            ("gcgohanaprincipal@yahoo.com", "Government College for Women, Gohana", "Sonipat", "gcw-gohana"),
            ("govtcollegehansi@gmail.com", "Government College Hansi", "Hisar", "gc-hansi"),
        ]

        default_password = "SecureCollegePass2026!"
        self.stdout.write("Creating logins...")

        for email, col_name, district, code in email_college_map:
            email = email.strip().lower()
            
            # Find or create college
            college, created = College.objects.get_or_create(
                code=code,
                defaults={
                    "name": col_name,
                    "district": district,
                    "college_type": "government",
                    "is_active": True,
                    "is_verified": True
                }
            )
            if created:
                self.stdout.write(f"Added missing college: {col_name}")

            # Check if user already exists
            user = User.objects.filter(email=email).first()
            if not user:
                user = User.objects.create_user(
                    email=email,
                    password=default_password,
                    college=college,
                    role="principal",
                    first_name="College",
                    last_name="Principal"
                )
                self.stdout.write(self.style.SUCCESS(f"Created login for: {email}"))
            else:
                user.college = college
                user.role = "principal"
                user.set_password(default_password)
                user.save()
                self.stdout.write(self.style.WARNING(f"Updated login and reset password for: {email}"))

        self.stdout.write(self.style.SUCCESS("All requested logins created successfully!"))
