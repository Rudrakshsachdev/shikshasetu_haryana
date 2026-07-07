from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone



class College(models.Model):
	"""
	Canonical institution record managed by admins.
	Used for user registration (FK) and the public college directory.
	"""

	class CollegeType(models.TextChoices):
		GOVERNMENT = 'government', 'Government'
		PRIVATE = 'private', 'Private'
		AIDED = 'aided', 'Government-Aided'
		AUTONOMOUS = 'autonomous', 'Autonomous'
		OTHER = 'other', 'Other'

	HARYANA_DISTRICTS = [
		('Ambala', 'Ambala'), ('Bhiwani', 'Bhiwani'), ('Charkhi Dadri', 'Charkhi Dadri'),
		('Faridabad', 'Faridabad'), ('Fatehabad', 'Fatehabad'), ('Gurugram', 'Gurugram'),
		('Hansi', 'Hansi'), ('Hisar', 'Hisar'), ('Jhajjar', 'Jhajjar'), ('Jind', 'Jind'),
		('Kaithal', 'Kaithal'), ('Karnal', 'Karnal'), ('Kurukshetra', 'Kurukshetra'),
		('Mahendragarh', 'Mahendragarh'), ('Nuh', 'Nuh'), ('Palwal', 'Palwal'),
		('Panchkula', 'Panchkula'), ('Panipat', 'Panipat'), ('Rewari', 'Rewari'),
		('Rohtak', 'Rohtak'), ('Sirsa', 'Sirsa'), ('Sonipat', 'Sonipat'),
		('Yamunanagar', 'Yamunanagar'),
	]

	# ── Core (existing) ──
	name = models.CharField(max_length=255, unique=True)
	code = models.SlugField(max_length=80, unique=True)
	is_active = models.BooleanField(default=True)
	sort_order = models.PositiveIntegerField(default=0)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	# ── Public directory fields (new) ──
	district = models.CharField(max_length=50, choices=HARYANA_DISTRICTS, blank=True, default='')
	college_type = models.CharField(
		max_length=20, choices=CollegeType.choices, blank=True, default='',
	)
	affiliated_university = models.CharField(max_length=300, blank=True, default='')
	email = models.EmailField(blank=True, default='')
	address = models.TextField(blank=True, default='')
	campus_address = models.TextField(blank=True, default='')
	naac_grade = models.CharField(max_length=10, blank=True, default='', help_text='e.g. A++, A+, A, B++')
	courses = models.JSONField(
		default=list, blank=True,
		help_text='List of course names, e.g. ["B.A.", "B.Sc.", "M.Com."]',
	)
	infrastructure = models.JSONField(
		default=dict, blank=True,
		help_text='Infrastructure flags, e.g. {"lab": true, "library": true}',
	)
	is_model_sanskriti = models.BooleanField(default=False, help_text='Awarded Model Sanskiti status')
	is_verified = models.BooleanField(default=False, help_text='Verified by HSHEC')
	website = models.URLField(max_length=300, blank=True, default='')
	established_year = models.PositiveIntegerField(null=True, blank=True)
	description = models.TextField(blank=True, default='')

	class Meta:
		ordering = ('sort_order', 'name')

	def __str__(self):
		return self.name

	def save(self, *args, **kwargs):
		if not self.code:
			from django.db import IntegrityError, transaction
			
			max_attempts = 5
			for attempt in range(max_attempts):
				try:
					with transaction.atomic():
						self.code = self.generate_institution_code()
						super().save(*args, **kwargs)
						return
				except IntegrityError as e:
					self.code = None
					# If we reached max attempts, raise the original exception
					if attempt == max_attempts - 1:
						raise e
		else:
			super().save(*args, **kwargs)

	def generate_institution_code(self):
		import re
		name_upper = self.name.upper()
		
		# Stop words to ignore
		stop_words = {
			'GOVERNMENT', 'COLLEGE', 'UNIVERSITY', 'FOR', 'WOMEN', 'OF', 'THE', 
			'AND', 'STATE', 'INSTITUTE', 'TECHNOLOGY', 'SCIENCE', 'ACADEMY', 
			'AIDED', 'PRIVATE', 'SCHOOL', 'DEPT', 'DEPARTMENT', 'HARYANA'
		}
		
		# Extract alphabetic words
		words = re.findall(r'[A-Z]+', name_upper)
		# Filter out stop words
		filtered_words = [w for w in words if w not in stop_words and len(w) > 0]
		
		# If no words are left, fallback to original words
		if not filtered_words:
			filtered_words = [w for w in words if len(w) > 0]
			
		# Generate prefix based on filtered words
		if len(filtered_words) >= 3:
			prefix = filtered_words[0][0] + filtered_words[1][0] + filtered_words[2][0]
		elif len(filtered_words) == 2:
			w1, w2 = filtered_words[0], filtered_words[1]
			if len(w1) >= 2:
				prefix = w1[:2] + w2[0]
			else:
				prefix = w1[0] + w2[:2]
		elif len(filtered_words) == 1:
			w = filtered_words[0]
			if len(w) >= 3:
				prefix = w[:3]
			else:
				prefix = w.ljust(3, 'X')
		else:
			prefix = 'INS'
			
		# Ensure prefix only has A-Z characters and is uppercase
		prefix = re.sub(r'[^A-Z]', '', prefix).upper()
		if len(prefix) < 3:
			prefix = prefix.ljust(3, 'X')
			
		# Sequential number search
		# We look for codes starting with prefix followed by exactly 3 digits
		existing_codes = College.objects.filter(code__istartswith=prefix).values_list('code', flat=True)
		
		# Parse the numbers out of codes that match our pattern
		numbers = []
		for c in existing_codes:
			code_upper = c.upper()
			if code_upper.startswith(prefix):
				suffix = code_upper[len(prefix):]
				if suffix.isdigit() and len(suffix) == 3:
					numbers.append(int(suffix))
					
		next_num = 1
		if numbers:
			next_num = max(numbers) + 1
			
		# Generate final code and ensure uniqueness by looping in case of race conditions
		while True:
			candidate_code = f"{prefix}{next_num:03d}"
			if not College.objects.filter(code=candidate_code).exists():
				return candidate_code
			next_num += 1




class UserManager(BaseUserManager):
	def create_user(self, email, password=None, **extra_fields):
		if not email:
			raise ValueError('Email address is required.')

		email = self.normalize_email(email).lower()
		user = self.model(email=email, **extra_fields)
		user.set_password(password)
		user.save(using=self._db)
		return user

	def create_superuser(self, email, password=None, **extra_fields):
		extra_fields.setdefault('is_staff', True)
		extra_fields.setdefault('is_superuser', True)
		extra_fields.setdefault('is_active', True)
		extra_fields.setdefault('role', User.Role.ADMIN)

		if extra_fields.get('is_staff') is not True:
			raise ValueError('Superuser must have is_staff=True.')
		if extra_fields.get('is_superuser') is not True:
			raise ValueError('Superuser must have is_superuser=True.')

		return self.create_user(email=email, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
	class Role(models.TextChoices):
		PRINCIPAL = 'principal', 'College Principal'
		ADMIN = 'admin', 'DHE Admin'
		MENTOR = 'mentor', 'Mentor'

	email_validator = RegexValidator(
		regex=r'^[^\s@]+@[^\s@]+\.[^\s@]+$',
		message='Enter a valid official college email address.',
	)

	phone_validator = RegexValidator(
		regex=r'^\+?[1-9]\d{9,14}$',
		message='Enter a valid phone number.',
	)

	email = models.EmailField('official college email', unique=True, validators=[email_validator])
	first_name = models.CharField(max_length=150, blank=True)
	last_name = models.CharField(max_length=150, blank=True)
	college = models.ForeignKey(
		College,
		on_delete=models.PROTECT,
		related_name='users',
		null=True,
		blank=True,
	)
	phone_number = models.CharField(max_length=15, validators=[phone_validator], blank=True, default='')
	role = models.CharField(max_length=20, choices=Role.choices, default=Role.PRINCIPAL)
	is_active = models.BooleanField(default=True)
	is_staff = models.BooleanField(default=False)
	date_joined = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	objects = UserManager()

	USERNAME_FIELD = 'email'
	REQUIRED_FIELDS = []

	class Meta:
		ordering = ('-date_joined',)

	def __str__(self):
		return self.email


# ──────────────────────────────────────────────────────────────────
# College Profile (Annexure I) Models
# ──────────────────────────────────────────────────────────────────

class CollegeProfile(models.Model):
	"""
	Main profile record for the Model Sanskiti College Scheme application.
	One profile per principal user. Contains basic info, location, and
	JSONFields for deeply nested fixed-shape sections.
	"""

	class Status(models.TextChoices):
		DRAFT = 'draft', 'Draft'
		SUBMITTED = 'submitted', 'Submitted'
		UNDER_REVIEW = 'under_review', 'Under Review'
		APPROVED = 'approved', 'Approved'
		REJECTED = 'rejected', 'Rejected'
		RESUBMITTED = 'resubmitted', 'Resubmitted'

	class LocationType(models.TextChoices):
		URBAN = 'Urban', 'Urban'
		SEMI_URBAN = 'Semi-urban', 'Semi-urban'
		RURAL = 'Rural', 'Rural'
		TRIBAL = 'Tribal', 'Tribal'
		HILLY = 'Hilly', 'Hilly'

	# ── Ownership & Meta ──
	college_user = models.OneToOneField(
		User,
		on_delete=models.CASCADE,
		related_name='college_profile',
		help_text='The principal user who owns this profile.',
	)
	status = models.CharField(
		max_length=20,
		choices=Status.choices,
		default=Status.DRAFT,
	)
	last_saved = models.DateTimeField(auto_now=True)
	submitted_at = models.DateTimeField(null=True, blank=True)
	application_id = models.CharField(
		max_length=50,
		unique=True,
		null=True,
		blank=True,
		help_text='Unique meaningful ID for this application form.',
	)

	# ── Section 1: Basic Information ──
	college_name = models.CharField(max_length=300, blank=True, default='')
	address = models.TextField(blank=True, default='')
	city = models.CharField(max_length=100, blank=True, default='')
	pin = models.CharField(max_length=10, blank=True, default='')
	state = models.CharField(max_length=100, blank=True, default='')
	website = models.URLField(max_length=300, blank=True, default='')

	# ── Section 2: Communication Details (fixed shape → JSON) ──
	communication = models.JSONField(
		default=dict,
		blank=True,
		help_text='{ principal: {name,telephone,mobile,email}, vicePrincipal: {…} }',
	)

	# ── Section 3: Institutional Details ──
	established_date = models.DateField(null=True, blank=True)
	affiliated_university = models.CharField(max_length=300, blank=True, default='')

	# ── Section 5: Location & Area ──
	location_type = models.CharField(
		max_length=20,
		choices=LocationType.choices,
		blank=True,
		default='',
	)
	campus_area = models.DecimalField(
		max_digits=12, decimal_places=2, null=True, blank=True,
		help_text='Campus area in sq. metres',
	)
	built_up_area = models.DecimalField(
		max_digits=12, decimal_places=2, null=True, blank=True,
		help_text='Built-up area in sq. metres',
	)

	# ── Section 8: Staff Positions (fixed grid → JSON) ──
	staff_positions = models.JSONField(
		default=dict,
		blank=True,
		help_text='{ sanctioned: {…}, recruited: {…}, vacant: N }',
	)

	# ── Section 9: Staff Qualifications (fixed grid → JSON) ──
	staff_qualifications = models.JSONField(
		default=dict,
		blank=True,
		help_text='{ permanent: {phd:{…},…}, temporary: {…} }',
	)

	# ── Section 11: Student Enrollment (fixed shape → JSON) ──
	student_enrollment = models.JSONField(
		default=dict,
		blank=True,
		help_text='{ diploma, ug, pg, phd, sameState, otherStates, nri, foreign }',
	)

	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-updated_at',)
		verbose_name = 'College Profile'
		verbose_name_plural = 'College Profiles'

	def __str__(self):
		return f'{self.college_name or "Untitled"} — {self.get_status_display()}'

	@property
	def display_application_id(self):
		if self.application_id:
			return self.application_id
		if self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			return f"MSC-{college_code}-ANX1-{year}-{self.college_user.id:04d}"
		return None

	def save(self, *args, **kwargs):
		if not self.application_id and self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			# MSC-CODE-ANX1-YEAR-USERID
			self.application_id = f"MSC-{college_code}-ANX1-{year}-{self.college_user.id:04d}"
			if 'update_fields' in kwargs:
				update_fields = set(kwargs['update_fields'])
				update_fields.add('application_id')
				kwargs['update_fields'] = list(update_fields)
		super().save(*args, **kwargs)


class StatutoryRecognition(models.Model):
	"""Section 4: Statutory recognitions — dynamic list attached to a profile."""

	profile = models.ForeignKey(
		CollegeProfile,
		on_delete=models.CASCADE,
		related_name='statutory_recognitions',
	)
	sr_no = models.PositiveIntegerField(default=1)
	authority = models.CharField(max_length=300, blank=True, default='')
	recognition_details = models.TextField(blank=True, default='')
	institution = models.CharField(max_length=300, blank=True, default='')
	programme = models.CharField(max_length=300, blank=True, default='')
	date = models.DateField(null=True, blank=True)
	validity = models.CharField(max_length=100, blank=True, default='')
	remarks = models.TextField(blank=True, default='')

	class Meta:
		ordering = ('sr_no',)

	def __str__(self):
		return f'{self.authority} — {self.recognition_details[:50]}'


class ProgrammeOffered(models.Model):
	"""Section 6: Programmes offered — dynamic list attached to a profile."""

	class Level(models.TextChoices):
		UG = 'UG', 'UG'
		PG = 'PG', 'PG'
		INTEGRATED = 'Integrated', 'Integrated'
		DIPLOMA = 'Diploma', 'Diploma'
		PG_DIPLOMA = 'PG Diploma', 'PG Diploma'
		CERTIFICATE = 'Certificate', 'Certificate'
		PHD = 'PhD', 'PhD'
		MPHIL = 'MPhil', 'MPhil'

	profile = models.ForeignKey(
		CollegeProfile,
		on_delete=models.CASCADE,
		related_name='programmes_offered',
	)
	sr_no = models.PositiveIntegerField(default=1)
	programme_level = models.CharField(
		max_length=20,
		choices=Level.choices,
		blank=True,
		default='',
	)
	programme_name = models.CharField(max_length=300, blank=True, default='')
	duration = models.CharField(max_length=50, blank=True, default='')
	entry_qualification = models.CharField(max_length=300, blank=True, default='')
	medium_of_instruction = models.CharField(max_length=100, blank=True, default='')
	sanctioned_strength = models.PositiveIntegerField(null=True, blank=True)
	students_admitted = models.PositiveIntegerField(null=True, blank=True)

	class Meta:
		ordering = ('sr_no',)
		verbose_name_plural = 'Programmes Offered'

	def __str__(self):
		return f'{self.programme_name} ({self.programme_level})'


class Department(models.Model):
	"""Section 7: Departments — dynamic list attached to a profile."""

	class Faculty(models.TextChoices):
		SCIENCE = 'Science', 'Science'
		ARTS = 'Arts', 'Arts'
		COMMERCE = 'Commerce', 'Commerce'
		OTHER = 'Any Other', 'Any Other'

	profile = models.ForeignKey(
		CollegeProfile,
		on_delete=models.CASCADE,
		related_name='departments',
	)
	faculty = models.CharField(
		max_length=20,
		choices=Faculty.choices,
		blank=True,
		default='',
	)
	department_name = models.CharField(max_length=300, blank=True, default='')
	has_ug = models.BooleanField(default=False)
	has_pg = models.BooleanField(default=False)
	has_research = models.BooleanField(default=False)

	class Meta:
		ordering = ('faculty', 'department_name')

	def __str__(self):
		return f'{self.department_name} ({self.faculty})'


class StudentAdmission(models.Model):
	"""
	Section 10: Student admissions for a specific academic year.
	Each category stores {male, female} counts as JSON.
	Always 3 entries per profile (last 3 years).
	"""

	profile = models.ForeignKey(
		CollegeProfile,
		on_delete=models.CASCADE,
		related_name='student_admissions',
	)
	year = models.CharField(max_length=20, blank=True, default='', help_text='e.g. 2022-23')
	sc = models.JSONField(default=dict, blank=True, help_text='{ male: N, female: N }')
	st = models.JSONField(default=dict, blank=True, help_text='{ male: N, female: N }')
	obc = models.JSONField(default=dict, blank=True, help_text='{ male: N, female: N }')
	general = models.JSONField(default=dict, blank=True, help_text='{ male: N, female: N }')
	others = models.JSONField(default=dict, blank=True, help_text='{ male: N, female: N }')

	class Meta:
		ordering = ('-year',)
		verbose_name_plural = 'Student Admissions'

	def __str__(self):
		return f'Admissions {self.year}'


# ──────────────────────────────────────────────────────────────────
# Self-Assessment (Annexure II) Model
# ──────────────────────────────────────────────────────────────────

class SelfAssessment(models.Model):
	"""
	Self-Assessment sheet for the Model Sanskiti College Scheme (Annexure II).
	One record per principal user.  All 50 NAAC criteria values are stored
	in the `criteria_data` JSONField as a flat key-value map, e.g.:
		{
			"c1": "100%",
			"c2": {"y1":"","y2":"","y3":"","y4":"","y5":""},
			"c12": "Yes",
			"c23_ncc": {"y1":"","y2":"","y3":""},
			"c23_nss": {"y1":"","y2":"","y3":""},
			"c28": {"y1":"","y2":"","y3":"","note":""},
			"c47_sub1": {"y1":"","y2":"","y3":"","y4":"","y5":""},
			...
		}
	"""

	class Status(models.TextChoices):
		DRAFT = 'draft', 'Draft'
		SUBMITTED = 'submitted', 'Submitted'
		UNDER_REVIEW = 'under_review', 'Under Review'
		APPROVED = 'approved', 'Approved'
		REJECTED = 'rejected', 'Rejected'
		RESUBMITTED = 'resubmitted', 'Resubmitted'

	college_user = models.OneToOneField(
		User,
		on_delete=models.CASCADE,
		related_name='self_assessment',
		help_text='The principal user who owns this assessment.',
	)
	status = models.CharField(
		max_length=20,
		choices=Status.choices,
		default=Status.DRAFT,
	)
	criteria_data = models.JSONField(
		default=dict,
		blank=True,
		help_text='All 50 criteria values keyed as c1..c50 with year-wise sub-objects.',
	)
	last_saved = models.DateTimeField(auto_now=True)
	submitted_at = models.DateTimeField(null=True, blank=True)
	application_id = models.CharField(
		max_length=50,
		unique=True,
		null=True,
		blank=True,
		help_text='Unique meaningful ID for this application form.',
	)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-updated_at',)
		verbose_name = 'Self Assessment'
		verbose_name_plural = 'Self Assessments'

	def __str__(self):
		return f'Self-Assessment — {self.college_user.email} — {self.get_status_display()}'

	@property
	def display_application_id(self):
		if self.application_id:
			return self.application_id
		if self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			return f"MSC-{college_code}-ANX2-{year}-{self.college_user.id:04d}"
		return None

	def save(self, *args, **kwargs):
		if not self.application_id and self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			# MSC-CODE-ANX2-YEAR-USERID
			self.application_id = f"MSC-{college_code}-ANX2-{year}-{self.college_user.id:04d}"
			if 'update_fields' in kwargs:
				update_fields = set(kwargs['update_fields'])
				update_fields.add('application_id')
				kwargs['update_fields'] = list(update_fields)
		super().save(*args, **kwargs)

	def calculate_scores(self):
		data = self.criteria_data or {}
		
		# Helper function to parse numeric values safely
		def get_num(key, year=None):
			val = data.get(key)
			if isinstance(val, dict) and year:
				val = val.get(year)
			if val is None or val == "":
				return 0.0
			# strip percent signs, ratio marks, spaces
			val_str = str(val).strip().replace('%', '')
			if ':' in val_str:
				val_str = val_str.split(':')[0].strip()
			try:
				return float(val_str)
			except ValueError:
				return 0.0

		# Helper to average over given list of years
		def avg_years(key, years):
			vals = [get_num(key, y) for y in years]
			return sum(vals) / len(years) if years else 0.0

		# Helper to sum over given list of years
		def sum_years(key, years):
			return sum(get_num(key, y) for y in years)

		scores = {}
		metric_details = {}

		# CRITERION 1
		# 1.2.1: Number of Add-on programs (last 5 years)
		# S.No. 2 -> key c2 (y1..y5)
		c2_sum = sum_years('c2', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c2_sum >= 25:
			scores['1.2.1'] = 4
		elif c2_sum >= 15:
			scores['1.2.1'] = 3
		elif c2_sum >= 5:
			scores['1.2.1'] = 2
		elif c2_sum >= 1:
			scores['1.2.1'] = 1
		else:
			scores['1.2.1'] = 0
		metric_details['1.2.1'] = {'value': c2_sum, 'benchmark': '>=25'}

		# 1.2.2: % students enrolled in Add-on programs (last 5 years)
		# S.No. 3 -> key c3 (y1..y5)
		c3_avg = avg_years('c3', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c3_avg >= 50:
			scores['1.2.2'] = 4
		elif c3_avg >= 35:
			scores['1.2.2'] = 3
		elif c3_avg >= 20:
			scores['1.2.2'] = 2
		elif c3_avg >= 10:
			scores['1.2.2'] = 1
		else:
			scores['1.2.2'] = 0
		metric_details['1.2.2'] = {'value': f"{round(c3_avg, 2)}%", 'benchmark': '>=50%'}

		# 1.3.2: % students doing project/fieldwork/internships (latest year)
		# S.No. 5 -> key c5 (y3, y4, y5) -> y5
		c5_val = get_num('c5', 'y5') or get_num('c5', 'y4') or get_num('c5', 'y3')
		if c5_val >= 35:
			scores['1.3.2'] = 4
		elif c5_val >= 20:
			scores['1.3.2'] = 3
		elif c5_val >= 10:
			scores['1.3.2'] = 2
		elif c5_val >= 5:
			scores['1.3.2'] = 1
		else:
			scores['1.3.2'] = 0
		metric_details['1.3.2'] = {'value': f"{c5_val}%", 'benchmark': '>=35%'}

		# 1.4.1: Feedback collected from stakeholders
		# key: c1_4_1. Options A, B, C, D, E. Fallback: if not set, check if we have c4 or general feedback.
		c1_4_1_val = str(data.get('c1_4_1', 'E')).upper().strip()
		# Fallback if it's Yes/No or empty:
		if c1_4_1_val not in ['A', 'B', 'C', 'D', 'E']:
			if c1_4_1_val == 'YES' or data.get('c4') is not None:
				c1_4_1_val = 'C'  # moderate fallback
			else:
				c1_4_1_val = 'E'
		scores['1.4.1'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c1_4_1_val, 0)
		metric_details['1.4.1'] = {'value': c1_4_1_val, 'benchmark': 'A'}


		# CRITERION 2
		# 2.1.1: Enrolment percentage
		# S.No. 6 -> key c6 (y3..y5)
		c6_avg = avg_years('c6', ['y3', 'y4', 'y5'])
		if c6_avg >= 80:
			scores['2.1.1'] = 4
		elif c6_avg >= 60:
			scores['2.1.1'] = 3
		elif c6_avg >= 40:
			scores['2.1.1'] = 2
		elif c6_avg >= 30:
			scores['2.1.1'] = 1
		else:
			scores['2.1.1'] = 0
		metric_details['2.1.1'] = {'value': f"{round(c6_avg, 2)}%", 'benchmark': '>=80%'}

		# 2.1.2: % seats filled reserved SC/ST/OBC
		# S.No. 7 -> key c7 (y3..y5)
		c7_avg = avg_years('c7', ['y3', 'y4', 'y5'])
		if c7_avg >= 80:
			scores['2.1.2'] = 4
		elif c7_avg >= 60:
			scores['2.1.2'] = 3
		elif c7_avg >= 50:
			scores['2.1.2'] = 2
		elif c7_avg >= 40:
			scores['2.1.2'] = 1
		else:
			scores['2.1.2'] = 0
		metric_details['2.1.2'] = {'value': f"{round(c7_avg, 2)}%", 'benchmark': '>=80%'}

		# 2.2.1: Student-Teacher Ratio (latest year)
		# S.No. 8 -> key c8 (y3..y5) -> latest year is y5
		c8_val = get_num('c8', 'y5') or get_num('c8', 'y4') or get_num('c8', 'y3')
		if c8_val > 0:
			if c8_val < 20:
				scores['2.2.1'] = 4
			elif c8_val <= 30:
				scores['2.2.1'] = 3
			elif c8_val <= 40:
				scores['2.2.1'] = 2
			elif c8_val <= 50:
				scores['2.2.1'] = 1
			else:
				scores['2.2.1'] = 0
		else:
			scores['2.2.1'] = 0
		metric_details['2.2.1'] = {'value': f"{c8_val}:1" if c8_val else "N/A", 'benchmark': '<20:1'}

		# 2.4.1: % full-time teachers vs sanctioned posts (last 5 years)
		# S.No. 10 -> key c10 (y3..y5)
		c10_avg = avg_years('c10', ['y3', 'y4', 'y5'])
		if c10_avg >= 75:
			scores['2.4.1'] = 4
		elif c10_avg >= 65:
			scores['2.4.1'] = 3
		elif c10_avg >= 50:
			scores['2.4.1'] = 2
		elif c10_avg >= 40:
			scores['2.4.1'] = 1
		else:
			scores['2.4.1'] = 0
		metric_details['2.4.1'] = {'value': f"{round(c10_avg, 2)}%", 'benchmark': '>=75%'}

		# 2.4.2: % full-time teachers with NET/PhD/D.Sc./D.Litt.
		# S.No. 11 -> key c11 (y3..y5)
		c11_avg = avg_years('c11', ['y3', 'y4', 'y5'])
		if c11_avg >= 75:
			scores['2.4.2'] = 4
		elif c11_avg >= 60:
			scores['2.4.2'] = 3
		elif c11_avg >= 50:
			scores['2.4.2'] = 2
		elif c11_avg >= 30:
			scores['2.4.2'] = 1
		else:
			scores['2.4.2'] = 0
		metric_details['2.4.2'] = {'value': f"{round(c11_avg, 2)}%", 'benchmark': '>=75%'}

		# 2.6.3: Pass percentage of students (last 5 years)
		# S.No. 14 -> key c14 (y3..y5)
		c14_avg = avg_years('c14', ['y3', 'y4', 'y5'])
		if c14_avg >= 90:
			scores['2.6.3'] = 4
		elif c14_avg >= 80:
			scores['2.6.3'] = 3
		elif c14_avg >= 70:
			scores['2.6.3'] = 2
		elif c14_avg >= 60:
			scores['2.6.3'] = 1
		else:
			scores['2.6.3'] = 0
		metric_details['2.6.3'] = {'value': f"{round(c14_avg, 2)}%", 'benchmark': '>=90%'}


		# CRITERION 3
		# 3.1.1: Research grants received (INR in Lakhs, last 5 years)
		# S.No. 15 -> key c15 (y1..y5)
		c15_sum = sum_years('c15', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c15_sum >= 15:
			scores['3.1.1'] = 4
		elif c15_sum >= 10:
			scores['3.1.1'] = 3
		elif c15_sum >= 5:
			scores['3.1.1'] = 2
		elif c15_sum >= 1:
			scores['3.1.1'] = 1
		else:
			scores['3.1.1'] = 0
		metric_details['3.1.1'] = {'value': f"{c15_sum} Lakhs", 'benchmark': '>=15 Lakhs'}

		# 3.2.2: Workshops/seminars/conferences conducted (last 5 years)
		# S.No. 17 -> key c17 (y1..y5)
		c17_sum = sum_years('c17', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c17_sum >= 40:
			scores['3.2.2'] = 4
		elif c17_sum >= 30:
			scores['3.2.2'] = 3
		elif c17_sum >= 20:
			scores['3.2.2'] = 2
		elif c17_sum >= 5:
			scores['3.2.2'] = 1
		else:
			scores['3.2.2'] = 0
		metric_details['3.2.2'] = {'value': c17_sum, 'benchmark': '>=40'}

		# 3.3.1: Research papers per teacher in UGC care list journals
		# S.No. 18 -> key c18 (y3..y5)
		c18_avg = avg_years('c18', ['y3', 'y4', 'y5'])
		if c18_avg >= 10:
			scores['3.3.1'] = 4
		elif c18_avg >= 5:
			scores['3.3.1'] = 3
		elif c18_avg >= 3:
			scores['3.3.1'] = 2
		elif c18_avg > 0:
			scores['3.3.1'] = 1
		else:
			scores['3.3.1'] = 0
		metric_details['3.3.1'] = {'value': round(c18_avg, 2), 'benchmark': '>=10'}

		# 3.3.2: Books/chapters/conference papers per teacher (last 5 years)
		# S.No. 20 -> key c20 (y3..y5)
		c20_avg = avg_years('c20', ['y3', 'y4', 'y5'])
		if c20_avg >= 10:
			scores['3.3.2'] = 4
		elif c20_avg >= 5:
			scores['3.3.2'] = 3
		elif c20_avg >= 3:
			scores['3.3.2'] = 2
		elif c20_avg > 0:
			scores['3.3.2'] = 1
		else:
			scores['3.3.2'] = 0
		metric_details['3.3.2'] = {'value': round(c20_avg, 2), 'benchmark': '>=10'}

		# 3.4.3: NSS/NCC extension & outreach programs (last 5 years)
		# S.No. 23 -> key c23_ncc (y3..y5), c23_nss (y3..y5)
		c23_sum = sum_years('c23_ncc', ['y3', 'y4', 'y5']) + sum_years('c23_nss', ['y3', 'y4', 'y5'])
		if c23_sum >= 40:
			scores['3.4.3'] = 4
		elif c23_sum >= 20:
			scores['3.4.3'] = 3
		elif c23_sum >= 10:
			scores['3.4.3'] = 2
		elif c23_sum >= 5:
			scores['3.4.3'] = 1
		else:
			scores['3.4.3'] = 0
		metric_details['3.4.3'] = {'value': c23_sum, 'benchmark': '>=40'}

		# 3.5.1: MoUs/collaborations/linkages (last 5 years)
		# S.No. 24 -> key c24 (y3..y5)
		c24_sum = sum_years('c24', ['y3', 'y4', 'y5'])
		if c24_sum >= 20:
			scores['3.5.1'] = 4
		elif c24_sum >= 15:
			scores['3.5.1'] = 3
		elif c24_sum >= 10:
			scores['3.5.1'] = 2
		elif c24_sum >= 1:
			scores['3.5.1'] = 1
		else:
			scores['3.5.1'] = 0
		metric_details['3.5.1'] = {'value': c24_sum, 'benchmark': '>=20'}


		# CRITERION 4
		# 4.1.2: % expenditure on infrastructure augmentation (excl. salary, last 5 years)
		# S.No. 26 -> key c26 (y3..y5)
		c26_avg = avg_years('c26', ['y3', 'y4', 'y5'])
		if c26_avg >= 25:
			scores['4.1.2'] = 4
		elif c26_avg >= 10:
			scores['4.1.2'] = 3
		elif c26_avg >= 5:
			scores['4.1.2'] = 2
		elif c26_avg >= 1:
			scores['4.1.2'] = 1
		else:
			scores['4.1.2'] = 0
		metric_details['4.1.2'] = {'value': f"{round(c26_avg, 2)}%", 'benchmark': '>=25%'}

		# 4.3.2: Student–Computer ratio (latest year)
		# S.No. 29 -> key c29 (y4, y5) -> y5
		c29_val = get_num('c29', 'y5') or get_num('c29', 'y4')
		if c29_val > 0:
			if c29_val <= 5:
				scores['4.3.2'] = 4
			elif c29_val <= 15:
				scores['4.3.2'] = 3
			elif c29_val <= 30:
				scores['4.3.2'] = 2
			elif c29_val <= 40:
				scores['4.3.2'] = 1
			else:
				scores['4.3.2'] = 0
		else:
			scores['4.3.2'] = 0
		metric_details['4.3.2'] = {'value': f"{c29_val}:1" if c29_val else "N/A", 'benchmark': '<=5:1'}

		# 4.4.1: % expenditure on infrastructure maintenance (excl. salary, last 5 years)
		# S.No. 30 -> key c30 (y4, y5)
		c30_avg = avg_years('c30', ['y4', 'y5'])
		if c30_avg >= 25:
			scores['4.4.1'] = 4
		elif c30_avg >= 20:
			scores['4.4.1'] = 3
		elif c30_avg >= 10:
			scores['4.4.1'] = 2
		elif c30_avg >= 1:
			scores['4.4.1'] = 1
		else:
			scores['4.4.1'] = 0
		metric_details['4.4.1'] = {'value': f"{round(c30_avg, 2)}%", 'benchmark': '>=25%'}


		# CRITERION 5
		# 5.1.1: % students benefited by scholarships/freeships (last 5 years)
		# S.No. 31 -> key c31 (y4, y5)
		c31_avg = avg_years('c31', ['y4', 'y5'])
		if c31_avg >= 70:
			scores['5.1.1'] = 4
		elif c31_avg >= 60:
			scores['5.1.1'] = 3
		elif c31_avg >= 50:
			scores['5.1.1'] = 2
		elif c31_avg >= 40:
			scores['5.1.1'] = 1
		else:
			scores['5.1.1'] = 0
		metric_details['5.1.1'] = {'value': f"{round(c31_avg, 2)}%", 'benchmark': '>=70%'}

		# 5.1.2: Capacity building initiatives
		# key: c5_1_2. List/string. Score: count items. A=4, B=3, C=2, D=1, E=0.
		# Fallback: if not set, check if we have any text in other fields.
		c5_1_2_val = str(data.get('c5_1_2', 'E')).upper().strip()
		if c5_1_2_val not in ['A', 'B', 'C', 'D', 'E']:
			if len(c5_1_2_val) > 1 and ',' in c5_1_2_val:
				# user checked checkbox items
				count = len([x for x in c5_1_2_val.split(',') if x.strip()])
				c5_1_2_val = {4: 'A', 3: 'B', 2: 'C', 1: 'D', 0: 'E'}.get(count, 'E')
			else:
				c5_1_2_val = 'E'
		scores['5.1.2'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c5_1_2_val, 0)
		metric_details['5.1.2'] = {'value': c5_1_2_val, 'benchmark': 'A'}

		# 5.1.3: % students guided for competitive exams/career counselling
		# S.No. 35 -> key c35 (y3..y5)
		c35_avg = avg_years('c35', ['y3', 'y4', 'y5'])
		if c35_avg >= 40:
			scores['5.1.3'] = 4
		elif c35_avg >= 30:
			scores['5.1.3'] = 3
		elif c35_avg >= 20:
			scores['5.1.3'] = 2
		elif c35_avg >= 5:
			scores['5.1.3'] = 1
		else:
			scores['5.1.3'] = 0
		metric_details['5.1.3'] = {'value': f"{round(c35_avg, 2)}%", 'benchmark': '>=40%'}

		# 5.1.4: Transparent grievance redressal mechanism
		# key: c5_1_4. Options A, B, C, D, E.
		c5_1_4_val = str(data.get('c5_1_4', 'E')).upper().strip()
		if c5_1_4_val not in ['A', 'B', 'C', 'D', 'E']:
			if len(c5_1_4_val) > 1 and ',' in c5_1_4_val:
				count = len([x for x in c5_1_4_val.split(',') if x.strip()])
				c5_1_4_val = {4: 'A', 3: 'B', 2: 'C', 1: 'D', 0: 'E'}.get(count, 'E')
			else:
				# Fallback: if c39 (notified committees) is Yes, give D or C
				c39_y5 = str(data.get('c39', {}).get('y5', 'No')).strip()
				c5_1_4_val = 'C' if c39_y5 == 'Yes' else 'E'
		scores['5.1.4'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c5_1_4_val, 0)
		metric_details['5.1.4'] = {'value': c5_1_4_val, 'benchmark': 'A'}

		# 5.2.1: % placement + higher education progression (last 5 years)
		# S.No. 32 (placement) + S.No. 33 (progression) (y4, y5)
		c32_avg = avg_years('c32', ['y4', 'y5'])
		c33_avg = avg_years('c33', ['y4', 'y5'])
		c521_sum = c32_avg + c33_avg
		if c521_sum >= 60:
			scores['5.2.1'] = 4
		elif c521_sum >= 40:
			scores['5.2.1'] = 3
		elif c521_sum >= 30:
			scores['5.2.1'] = 2
		elif c521_sum >= 10:
			scores['5.2.1'] = 1
		else:
			scores['5.2.1'] = 0
		metric_details['5.2.1'] = {'value': f"{round(c521_sum, 2)}%", 'benchmark': '>=60%'}

		# 5.2.2: % students qualifying national/state/international exams
		# S.No. 36 -> key c36 (y1..y5)
		c36_avg = avg_years('c36', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c36_avg >= 10:
			scores['5.2.2'] = 4
		elif c36_avg >= 7:
			scores['5.2.2'] = 3
		elif c36_avg >= 4:
			scores['5.2.2'] = 2
		elif c36_avg >= 1:
			scores['5.2.2'] = 1
		else:
			scores['5.2.2'] = 0
		metric_details['5.2.2'] = {'value': f"{round(c36_avg, 2)}%", 'benchmark': '>=10%'}

		# 5.3.1: Awards/medals in sports/cultural (last 5 years)
		# S.No. 37 -> key c37 (y3..y5)
		c37_sum = sum_years('c37', ['y3', 'y4', 'y5'])
		if c37_sum >= 30:
			scores['5.3.1'] = 4
		elif c37_sum >= 20:
			scores['5.3.1'] = 3
		elif c37_sum >= 10:
			scores['5.3.1'] = 2
		elif c37_sum >= 5:
			scores['5.3.1'] = 1
		else:
			scores['5.3.1'] = 0
		metric_details['5.3.1'] = {'value': c37_sum, 'benchmark': '>=30'}

		# 5.3.2: Avg sports/cultural programs participated (last 5 years)
		# S.No. 38 -> key c38 (y3..y5)
		c38_avg = avg_years('c38', ['y3', 'y4', 'y5'])
		if c38_avg >= 30:
			scores['5.3.2'] = 4
		elif c38_avg >= 20:
			scores['5.3.2'] = 3
		elif c38_avg >= 10:
			scores['5.3.2'] = 2
		elif c38_avg >= 5:
			scores['5.3.2'] = 1
		else:
			scores['5.3.2'] = 0
		metric_details['5.3.2'] = {'value': round(c38_avg, 2), 'benchmark': '>=30'}


		# CRITERION 6
		# 6.2.2: E-governance implementation
		# key: c6_2_2. Options A, B, C, D, E.
		c6_2_2_val = str(data.get('c6_2_2', 'E')).upper().strip()
		if c6_2_2_val not in ['A', 'B', 'C', 'D', 'E']:
			if len(c6_2_2_val) > 1 and ',' in c6_2_2_val:
				count = len([x for x in c6_2_2_val.split(',') if x.strip()])
				c6_2_2_val = {4: 'A', 3: 'B', 2: 'C', 1: 'D', 0: 'E'}.get(count, 'E')
			else:
				# Fallback: check c42 (e-governance y1..y5 Yes/No)
				c42_y5 = str(data.get('c42', {}).get('y5', 'No')).strip()
				c6_2_2_val = 'A' if c42_y5 == 'Yes' else 'E'
		scores['6.2.2'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c6_2_2_val, 0)
		metric_details['6.2.2'] = {'value': c6_2_2_val, 'benchmark': 'A'}

		# 6.3.2: % teachers with financial support for conferences (last 5 years)
		# S.No. 44 -> key c44 (y1..y5)
		c44_avg = avg_years('c44', ['y1', 'y2', 'y3', 'y4', 'y5'])
		if c44_avg >= 50:
			scores['6.3.2'] = 4
		elif c44_avg >= 40:
			scores['6.3.2'] = 3
		elif c44_avg >= 20:
			scores['6.3.2'] = 2
		elif c44_avg >= 5:
			scores['6.3.2'] = 1
		else:
			scores['6.3.2'] = 0
		metric_details['6.3.2'] = {'value': f"{round(c44_avg, 2)}%", 'benchmark': '>=50%'}

		# 6.3.3: % staff in FDP/professional development programs (last 5 years)
		# S.No. 45 -> key c45 (y3..y5)
		c45_avg = avg_years('c45', ['y3', 'y4', 'y5'])
		if c45_avg >= 50:
			scores['6.3.3'] = 4
		elif c45_avg >= 40:
			scores['6.3.3'] = 3
		elif c45_avg >= 30:
			scores['6.3.3'] = 2
		elif c45_avg >= 10:
			scores['6.3.3'] = 1
		else:
			scores['6.3.3'] = 0
		metric_details['6.3.3'] = {'value': f"{round(c45_avg, 2)}%", 'benchmark': '>=50%'}

		# 6.5.2: Quality assurance initiatives
		# key: c47. Sub1..Sub4. Count how many of these 4 are Yes or populated
		sub1_val = str(data.get('c47_sub1', {}).get('y5', 'No')).strip() == 'Yes'
		sub2_val = str(data.get('c47_sub2', {}).get('y5', 'No')).strip() == 'Yes'
		sub3_val = str(data.get('c47_sub3', {}).get('y5', 'No')).strip() == 'Yes'
		sub4_val = bool(data.get('c47_sub4', {}).get('y5'))
		
		qa_count = sum([sub1_val, sub2_val, sub3_val, sub4_val])
		c652_val = {4: 'A', 3: 'B', 2: 'C', 1: 'D', 0: 'E'}.get(qa_count, 'E')
		scores['6.5.2'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c652_val, 0)
		metric_details['6.5.2'] = {'value': f"{qa_count}/4 active", 'benchmark': 'A'}


		# CRITERION 7
		# 7.1.2: Facilities for energy/waste/water/green/disabled-friendly
		# key: c7_1_2.
		c7_1_2_val = str(data.get('c7_1_2', 'E')).upper().strip()
		if c7_1_2_val not in ['A', 'B', 'C', 'D', 'E']:
			if len(c7_1_2_val) > 1 and ',' in c7_1_2_val:
				count = len([x for x in c7_1_2_val.split(',') if x.strip()])
				c7_1_2_val = {5: 'A', 4: 'B', 3: 'C', 2: 'D', 1: 'E', 0: 'E'}.get(count, 'E')
			else:
				# Fallback: check c49 (Yes/No y1..y5)
				c49_y5 = str(data.get('c49', {}).get('y5', 'No')).strip()
				c7_1_2_val = 'B' if c49_y5 == 'Yes' else 'E'
		scores['7.1.2'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c7_1_2_val, 0)
		metric_details['7.1.2'] = {'value': c7_1_2_val, 'benchmark': 'A'}

		# 7.1.3: Quality audits on environment and energy
		# key: c7_1_3.
		c7_1_3_val = str(data.get('c7_1_3', 'E')).upper().strip()
		if c7_1_3_val not in ['A', 'B', 'C', 'D', 'E']:
			if len(c7_1_3_val) > 1 and ',' in c7_1_3_val:
				count = len([x for x in c7_1_3_val.split(',') if x.strip()])
				c7_1_3_val = {4: 'A', 3: 'B', 2: 'C', 1: 'D', 0: 'E'}.get(count, 'E')
			else:
				# Fallback: check c50 (Yes/No y1..y5)
				c50_y5 = str(data.get('c50', {}).get('y5', 'No')).strip()
				c7_1_3_val = 'B' if c50_y5 == 'Yes' else 'E'
		scores['7.1.3'] = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'E': 0}.get(c7_1_3_val, 0)
		metric_details['7.1.3'] = {'value': c7_1_3_val, 'benchmark': 'A'}

		# Group by Criterion and calculate average GPA
		criterion_groups = {
			'Criterion 1': ['1.2.1', '1.2.2', '1.3.2', '1.4.1'],
			'Criterion 2': ['2.1.1', '2.1.2', '2.2.1', '2.4.1', '2.4.2', '2.6.3'],
			'Criterion 3': ['3.1.1', '3.2.2', '3.3.1', '3.3.2', '3.4.3', '3.5.1'],
			'Criterion 4': ['4.1.2', '4.3.2', '4.4.1'],
			'Criterion 5': ['5.1.1', '5.1.2', '5.1.3', '5.1.4', '5.2.1', '5.2.2', '5.3.1', '5.3.2'],
			'Criterion 6': ['6.2.2', '6.3.2', '6.3.3', '6.5.2'],
			'Criterion 7': ['7.1.2', '7.1.3']
		}

		criterion_scores = {}
		total_points = 0
		metric_count = 0

		for crit_name, metrics_list in criterion_groups.items():
			crit_points = sum(scores.get(m, 0) for m in metrics_list)
			criterion_scores[crit_name] = round(crit_points / len(metrics_list), 2)
			total_points += crit_points
			metric_count += len(metrics_list)

		cgpa = round(total_points / metric_count, 2) if metric_count > 0 else 0.0

		return {
			'cgpa': cgpa,
			'criterion_scores': criterion_scores,
			'metric_scores': scores,
			'metric_details': metric_details
		}

	def save(self, *args, **kwargs):
		if not self.application_id and self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			# MSC-CODE-ANX2-YEAR-USERID
			self.application_id = f"MSC-{college_code}-ANX2-{year}-{self.college_user.id:04d}"
			if 'update_fields' in kwargs:
				update_fields = set(kwargs['update_fields'])
				update_fields.add('application_id')
				kwargs['update_fields'] = list(update_fields)
		super().save(*args, **kwargs)

# ──────────────────────────────────────────────────────────────────
# Annual Action Plan (Annexure III) Model
# ──────────────────────────────────────────────────────────────────

class AnnualActionPlan(models.Model):
	"""
	Annual Action Plan form for the Model Sanskiti College Scheme (Annexure III).
	One record per principal user. All 26 criteria values are stored
	in the `criteria_data` JSONField as a keyed object, e.g.:
		{
			"c1": {"baseline": "2500", "yr1": "2700", "yr2": "2900", "yr3": "3000"},
			"c2": {"baseline": "3", "yr1": "4", "yr2": "4", "yr3": "5"},
			...
		}
	"""

	class Status(models.TextChoices):
		DRAFT = 'draft', 'Draft'
		SUBMITTED = 'submitted', 'Submitted'
		UNDER_REVIEW = 'under_review', 'Under Review'
		APPROVED = 'approved', 'Approved'
		REJECTED = 'rejected', 'Rejected'
		RESUBMITTED = 'resubmitted', 'Resubmitted'

	college_user = models.OneToOneField(
		User,
		on_delete=models.CASCADE,
		related_name='annual_action_plan',
		help_text='The principal user who owns this action plan.',
	)
	status = models.CharField(
		max_length=20,
		choices=Status.choices,
		default=Status.DRAFT,
	)
	criteria_data = models.JSONField(
		default=dict,
		blank=True,
		help_text='All 26 criteria values keyed as c1..c26 with baseline/yr1/yr2/yr3 sub-objects.',
	)
	last_saved = models.DateTimeField(auto_now=True)
	submitted_at = models.DateTimeField(null=True, blank=True)
	application_id = models.CharField(
		max_length=50,
		unique=True,
		null=True,
		blank=True,
		help_text='Unique meaningful ID for this action plan form.',
	)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-updated_at',)
		verbose_name = 'Annual Action Plan'
		verbose_name_plural = 'Annual Action Plans'

	def __str__(self):
		return f'Action Plan — {self.college_user.email} — {self.get_status_display()}'

	@property
	def display_application_id(self):
		if self.application_id:
			return self.application_id
		if self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			return f"MSC-{college_code}-ANX3-{year}-{self.college_user.id:04d}"
		return None

	def save(self, *args, **kwargs):
		if not self.application_id and self.college_user and self.college_user.college:
			college_code = self.college_user.college.code.upper()
			year = timezone.now().year
			# MSC-CODE-ANX3-YEAR-USERID
			self.application_id = f"MSC-{college_code}-ANX3-{year}-{self.college_user.id:04d}"
			if 'update_fields' in kwargs:
				update_fields = set(kwargs['update_fields'])
				update_fields.add('application_id')
				kwargs['update_fields'] = list(update_fields)
		super().save(*args, **kwargs)


# ──────────────────────────────────────────────────────────────────
# College Documents Model
# ──────────────────────────────────────────────────────────────────

class CollegeDocument(models.Model):
	"""
	Stores Cloudinary metadata for supporting documents uploaded by the
	College Principal as part of the Model Sanskiti College Scheme application.

	The actual file lives on Cloudinary (direct unsigned upload from the browser).
	This model only holds the resulting URL, public_id, and audit fields.

	One active document per (college_user, document_type) pair is enforced
	by the application layer (old docs are soft-deleted on replace).
	"""

	class DocumentType(models.TextChoices):
		ABILITY_ENHANCEMENT = 'ability_enhancement', 'Ability Enhancement / Value Added Courses List'
		VISION_MISSION      = 'vision_mission',      'Vision and Mission Statement'
		NCC_LIST            = 'ncc_list',            'NCC Extension Activities List'
		NSS_LIST            = 'nss_list',            'NSS Extension Activities List'
		INFRASTRUCTURE_LIST = 'infrastructure_list', 'List of Available Infrastructure and Other Facilities'
		AFFILIATION_LETTER  = 'affiliation_letter',  'University Affiliation Letter'
		NAAC_CERTIFICATE    = 'naac_certificate',    'NAAC Accreditation Certificate'

	CRITERIA_REFS = {
		'ability_enhancement': 'Annexure II · Criterion 1 · S.No. 4',
		'vision_mission':      'Annexure II · Criterion 6 · S.No. 40',
		'ncc_list':            'Annexure II · Criterion 3 · S.No. 22',
		'nss_list':            'Annexure II · Criterion 3 · S.No. 22',
		'infrastructure_list': 'Annexure II · Criterion 4 · S.No. 25',
		'affiliation_letter':  'Annexure I · Basic Information',
		'naac_certificate':    'Annexure I · Institutional Details',
	}

	college_user         = models.ForeignKey(
		User,
		on_delete=models.CASCADE,
		related_name='college_documents',
		help_text='The principal user who uploaded this document.',
	)
	document_type        = models.CharField(
		max_length=30,
		choices=DocumentType.choices,
	)
	original_name        = models.CharField(max_length=500, help_text='Original filename as uploaded.')
	cloudinary_url       = models.URLField(max_length=1000, help_text='Secure Cloudinary delivery URL.')
	cloudinary_public_id = models.CharField(max_length=500, help_text='Cloudinary public_id for management.')
	file_size            = models.PositiveIntegerField(help_text='File size in bytes.')
	file_format          = models.CharField(max_length=10, help_text='e.g. pdf, docx, xlsx')
	is_active            = models.BooleanField(default=True, help_text='False = soft-deleted.')
	uploaded_at          = models.DateTimeField(auto_now_add=True)
	updated_at           = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-uploaded_at',)
		verbose_name = 'College Document'
		verbose_name_plural = 'College Documents'

	def __str__(self):
		return f'{self.college_user.email} — {self.document_type} — {self.original_name}'

	@property
	def criteria_ref(self):
		return self.CRITERIA_REFS.get(self.document_type, '')

	@property
	def file_size_display(self):
		if self.file_size < 1024 * 1024:
			return f'{round(self.file_size / 1024, 1)} KB'
		return f'{round(self.file_size / (1024 * 1024), 2)} MB'


# ──────────────────────────────────────────────────────────────────
# Unified Application Tracker
# ──────────────────────────────────────────────────────────────────

def _default_section_completion():
	"""Factory for the default section_completion structure."""
	sections = [
		'basicInfo', 'communication', 'institutionalDetails',
		'statutoryRecognitions', 'locationArea', 'programmesOffered',
		'departments', 'staffPositions', 'staffQualifications',
		'studentAdmissions', 'studentEnrollment',
		'selfAssessmentCriterion1', 'selfAssessmentCriterion2',
		'selfAssessmentCriterion3', 'selfAssessmentCriterion4',
		'selfAssessmentCriterion5', 'selfAssessmentCriterion6',
		'selfAssessmentCriterion7',
	]
	result = {}
	for s in sections:
		result[s] = {
			'isComplete': False,
			'completionPercent': 0,
			'lastSaved': None,
			'fields': {'total': 0, 'filled': 0},
		}
	result['documents'] = {
		'isComplete': False,
		'completionPercent': 0,
		'uploaded': 0,
		'total': 7,
	}
	return result


# Section weights for overall completion calculation
SECTION_WEIGHTS = {
	'basicInfo': 6,
	'communication': 5,
	'institutionalDetails': 5,
	'statutoryRecognitions': 4,
	'locationArea': 4,
	'programmesOffered': 8,
	'departments': 6,
	'staffPositions': 6,
	'staffQualifications': 6,
	'studentAdmissions': 5,
	'studentEnrollment': 5,
	'selfAssessmentCriterion1': 4,
	'selfAssessmentCriterion2': 5,
	'selfAssessmentCriterion3': 4,
	'selfAssessmentCriterion4': 4,
	'selfAssessmentCriterion5': 4,
	'selfAssessmentCriterion6': 5,
	'selfAssessmentCriterion7': 4,
	'documents': 10,
}


class Application(models.Model):
	"""
	Unified application tracker for the Model Sanskiti College Scheme.
	One record per principal user. Tracks per-section completion,
	overall weighted progress, status history, and submission state.
	"""

	class Status(models.TextChoices):
		DRAFT = 'draft', 'Draft'
		SUBMITTED = 'submitted', 'Submitted'
		UNDER_REVIEW = 'under_review', 'Under Review'
		SHORTLISTED = 'shortlisted', 'Shortlisted'
		APPROVED = 'approved', 'Approved'
		REJECTED = 'rejected', 'Rejected'
		RESUBMITTED = 'resubmitted', 'Resubmitted'

	college_user = models.OneToOneField(
		User,
		on_delete=models.CASCADE,
		related_name='application',
		help_text='The principal user who owns this application.',
	)
	college_name = models.CharField(max_length=300, blank=True, default='')
	principal_name = models.CharField(max_length=300, blank=True, default='')

	status = models.CharField(
		max_length=20,
		choices=Status.choices,
		default=Status.DRAFT,
	)
	status_history = models.JSONField(
		default=list,
		blank=True,
		help_text='List of {status, changed_at, changed_by, remarks} entries.',
	)

	section_completion = models.JSONField(
		default=_default_section_completion,
		blank=True,
		help_text='Per-section completion data.',
	)
	overall_completion = models.IntegerField(default=0)
	can_submit = models.BooleanField(default=False)

	submitted_at = models.DateTimeField(null=True, blank=True)
	last_updated = models.DateTimeField(auto_now=True)

	review_remarks = models.TextField(blank=True, default='')
	reviewed_by = models.ForeignKey(
		User,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name='reviewed_applications',
	)
	reviewed_at = models.DateTimeField(null=True, blank=True)

	declaration_accepted = models.BooleanField(default=False)
	declaration_accepted_at = models.DateTimeField(null=True, blank=True)

	application_id = models.CharField(
		max_length=50,
		unique=True,
		null=True,
		blank=True,
		help_text='Unique meaningful ID, e.g. MSC-KNL-APP-2026-0001',
	)

	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-updated_at',)
		verbose_name = 'Application'
		verbose_name_plural = 'Applications'

	def __str__(self):
		return f'{self.college_name or "Untitled"} — {self.get_status_display()}'

	@property
	def display_application_id(self):
		if self.application_id:
			return self.application_id
		if self.college_user:
			college = self.college_user.college
			code = college.code.upper() if college else 'NONE'
			year = timezone.now().year
			return f"MSC-{code}-APP-{year}-{self.college_user.id:04d}"
		return None

	def save(self, *args, **kwargs):
		if not self.application_id and self.college_user:
			college = self.college_user.college
			code = college.code.upper() if college else 'NONE'
			year = timezone.now().year
			self.application_id = f"MSC-{code}-APP-{year}-{self.college_user.id:04d}"
			if 'update_fields' in kwargs:
				update_fields = set(kwargs['update_fields'])
				update_fields.add('application_id')
				kwargs['update_fields'] = list(update_fields)
		super().save(*args, **kwargs)

	def recalculate_completion(self):
		"""Recalculate overall_completion from section_completion data."""
		total_weighted = 0
		sections = self.section_completion or {}

		for section_key, weight in SECTION_WEIGHTS.items():
			section_data = sections.get(section_key, {})
			pct = section_data.get('completionPercent', 0)
			total_weighted += (pct / 100) * weight

		self.overall_completion = min(100, round(total_weighted))
		self.can_submit = self.overall_completion >= 100
		return self.overall_completion


# ──────────────────────────────────────────────────────────────────
# Action Plan Benchmark Model
# ──────────────────────────────────────────────────────────────────

class ActionPlanBenchmark(models.Model):
	BENCHMARK_TYPE_CHOICES = [
		('gte', 'Greater Than or Equal To'),
		('lte', 'Less Than or Equal To'),
		('lt',  'Less Than'),
		('exact', 'Exact or Greater'),
	]

	criteria_id      = models.IntegerField(unique=True)
	label            = models.CharField(max_length=500)
	benchmark_value  = models.FloatField()
	benchmark_type   = models.CharField(max_length=10, choices=BENCHMARK_TYPE_CHOICES)
	benchmark_display = models.CharField(max_length=50)  # e.g. ">= 80%" or "< 20:1"
	unit             = models.CharField(max_length=20)   # "%" or "ratio" or "count" or "lakhs"
	helper_text      = models.CharField(max_length=500, blank=True)
	is_ratio         = models.BooleanField(default=False)
	is_active        = models.BooleanField(default=True)
	created_at       = models.DateTimeField(auto_now_add=True)
	updated_at       = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ['criteria_id']

	def __str__(self):
		return f"Criteria {self.criteria_id} - {self.label}"


# ──────────────────────────────────────────────────────────────────
# News & Notices Model
# ──────────────────────────────────────────────────────────────────

class NewsNotice(models.Model):
	class CategoryType(models.TextChoices):
		NEWS = 'news', 'News'
		NOTICE = 'notice', 'Notice'

	title = models.CharField(max_length=255)
	category = models.CharField(max_length=10, choices=CategoryType.choices, default=CategoryType.NOTICE)
	badge_text = models.CharField(max_length=50, blank=True, default='', help_text="Custom badge label, e.g. Circular, Scheme Update, Tender")
	excerpt = models.TextField(blank=True, default='')
	content = models.TextField(blank=True, default='') # detailed content
	publish_date = models.DateTimeField(default=timezone.now)
	expiry_date = models.DateTimeField(null=True, blank=True)
	is_published = models.BooleanField(default=True)
	is_pinned = models.BooleanField(default=False)

	# Cloudinary integration fields
	attachment_name = models.CharField(max_length=255, blank=True, default='')
	cloudinary_url = models.URLField(max_length=1000, blank=True, default='')
	cloudinary_public_id = models.CharField(max_length=500, blank=True, default='')
	external_link = models.URLField(max_length=300, blank=True, default='')

	notice_id = models.CharField(
		max_length=50,
		unique=True,
		null=True,
		blank=True,
		help_text="Unique meaningful ID, e.g. DHE-NTC-2026-X8F2"
	)

	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-is_pinned', '-publish_date', '-created_at')

	def __str__(self):
		return f'[{self.category.upper()}] {self.title}'

	def save(self, *args, **kwargs):
		if not self.notice_id:
			import random
			import string
			
			prefix = "DHE-NEWS" if self.category == 'news' else "DHE-NTC"
			year = timezone.now().year
			max_attempts = 10
			for attempt in range(max_attempts):
				suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
				candidate_id = f"{prefix}-{year}-{suffix}"
				if not NewsNotice.objects.filter(notice_id=candidate_id).exists():
					self.notice_id = candidate_id
					break
			if not self.notice_id:
				self.notice_id = f"{prefix}-{year}-{random.randint(1000, 9999)}"

		super().save(*args, **kwargs)


class Event(models.Model):
	title = models.CharField(max_length=255)
	event_id = models.CharField(
		max_length=50,
		unique=True,
		blank=True,
		null=True,
		help_text="Unique serial ID, e.g. DHE-EVT-2026-X8F2"
	)
	description = models.TextField()
	start_date = models.DateTimeField()
	end_date = models.DateTimeField()
	
	banner_name = models.CharField(max_length=255, blank=True, default='')
	banner_cloudinary_url = models.URLField(max_length=1000, blank=True, default='')
	banner_cloudinary_public_id = models.CharField(max_length=500, blank=True, default='')
	
	location = models.CharField(max_length=255, help_text="Venue or Online platform link")
	organizer = models.CharField(max_length=255, help_text="e.g. Department of Higher Education, Haryana")
	
	registration_link = models.URLField(max_length=500, blank=True, default='')
	external_link = models.URLField(max_length=500, blank=True, default='')
	
	is_published = models.BooleanField(default=True)
	is_pinned = models.BooleanField(default=False)
	
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-is_pinned', 'start_date', '-created_at')

	def __str__(self):
		return f'[EVENT] {self.title}'

	def save(self, *args, **kwargs):
		if not self.event_id:
			import random
			import string
			
			prefix = "DHE-EVT"
			year = timezone.now().year
			max_attempts = 10
			for attempt in range(max_attempts):
				suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
				candidate_id = f"{prefix}-{year}-{suffix}"
				if not Event.objects.filter(event_id=candidate_id).exists():
					self.event_id = candidate_id
					break
			if not self.event_id:
				self.event_id = f"{prefix}-{year}-{random.randint(1000, 9999)}"

		super().save(*args, **kwargs)


class Download(models.Model):
	CATEGORY_CHOICES = [
		('syllabus', 'Syllabus'),
		('prospectus', 'Prospectus'),
		('guidelines', 'Guidelines/Acts'),
		('forms', 'Forms & Formats'),
		('other', 'Other Documents')
	]

	title = models.CharField(max_length=255)
	download_id = models.CharField(
		max_length=50,
		unique=True,
		blank=True,
		null=True,
		help_text="Unique document ID, e.g. DHE-DOC-2026-X8F2"
	)
	description = models.TextField(blank=True, default='')
	category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='other')
	version = models.CharField(max_length=20, default='1.0.0', blank=True)
	
	file_name = models.CharField(max_length=255)
	cloudinary_url = models.URLField(max_length=1000)
	cloudinary_public_id = models.CharField(max_length=500)
	external_url = models.URLField(max_length=500, blank=True, default='')
	
	download_count = models.PositiveIntegerField(default=0)
	is_published = models.BooleanField(default=True)
	is_featured = models.BooleanField(default=False)
	
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('-is_featured', '-created_at')

	def __str__(self):
		return f'[DOWNLOAD] {self.title}'

	def save(self, *args, **kwargs):
		if not self.download_id:
			import random
			import string
			
			prefix = "DHE-DOC"
			year = timezone.now().year
			max_attempts = 10
			for attempt in range(max_attempts):
				suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
				candidate_id = f"{prefix}-{year}-{suffix}"
				if not Download.objects.filter(download_id=candidate_id).exists():
					self.download_id = candidate_id
					break
			if not self.download_id:
				self.download_id = f"{prefix}-{year}-{random.randint(1000, 9999)}"

		super().save(*args, **kwargs)


# ──────────────────────────────────────────────────────────────────
# Mentor Assignment Model
# ──────────────────────────────────────────────────────────────────

class MentorAssignment(models.Model):
	"""
	Links a mentor user to one or more colleges for review.
	Admins assign colleges to mentors; mentors can only access
	their assigned colleges' data.
	"""
	mentor = models.ForeignKey(
		User,
		on_delete=models.CASCADE,
		related_name='mentor_assignments',
		limit_choices_to={'role': 'mentor'},
		help_text='The mentor user assigned to review this college.',
	)
	college = models.ForeignKey(
		College,
		on_delete=models.CASCADE,
		related_name='mentor_assignments',
		help_text='The college assigned to this mentor.',
	)
	assigned_by = models.ForeignKey(
		User,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name='assignments_made',
		help_text='The admin who made this assignment.',
	)
	assigned_at = models.DateTimeField(auto_now_add=True)
	is_active = models.BooleanField(default=True)
	notes = models.TextField(blank=True, default='', help_text='Optional notes about this assignment.')

	class Meta:
		unique_together = ('mentor', 'college')
		ordering = ('-assigned_at',)
		verbose_name = 'Mentor Assignment'
		verbose_name_plural = 'Mentor Assignments'

	def __str__(self):
		return f'{self.mentor.email} -> {self.college.name}'


# ──────────────────────────────────────────────────────────────────
# Mentor Review Model
# ──────────────────────────────────────────────────────────────────

class MentorReview(models.Model):
	"""
	Structured review and feedback from a mentor for a specific
	college application. Supports per-section and per-criterion
	feedback alongside overall observations and recommendations.
	Visible to the college principal and admin.
	"""

	class ReviewStatus(models.TextChoices):
		IN_PROGRESS = 'in_progress', 'In Progress'
		COMPLETED = 'completed', 'Completed'
		REVISION_REQUESTED = 'revision_requested', 'Revision Requested'

	mentor = models.ForeignKey(
		User,
		on_delete=models.CASCADE,
		related_name='mentor_reviews',
		help_text='The mentor who wrote this review.',
	)
	application = models.ForeignKey(
		'Application',
		on_delete=models.CASCADE,
		related_name='mentor_reviews',
		help_text='The application being reviewed.',
	)
	status = models.CharField(
		max_length=20,
		choices=ReviewStatus.choices,
		default=ReviewStatus.IN_PROGRESS,
	)
	overall_observations = models.TextField(
		blank=True, default='',
		help_text='High-level observations about the college application.',
	)
	recommendations = models.TextField(
		blank=True, default='',
		help_text='Improvement recommendations for the college.',
	)
	overall_rating = models.PositiveIntegerField(
		null=True, blank=True,
		help_text='Overall rating 1-5.',
	)
	section_feedback = models.JSONField(
		default=dict,
		blank=True,
		help_text='Per-section feedback JSON object.',
	)
	criteria_feedback = models.JSONField(
		default=dict,
		blank=True,
		help_text='Per-criterion feedback for action plan criteria JSON object.',
	)

	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		unique_together = ('mentor', 'application')
		ordering = ('-updated_at',)
		verbose_name = 'Mentor Review'
		verbose_name_plural = 'Mentor Reviews'

	def __str__(self):
		college_name = self.application.college_name if self.application else 'Unknown'
		return f'Review by {self.mentor.email} - {college_name} - {self.get_status_display()}'


class HeroSectionConfig(models.Model):
	heading = models.CharField(max_length=255, default="MSCMEP")
	subheading = models.CharField(max_length=255, default="Model Sanskriti's College — Monitoring & Evaluation Portal")
	description = models.TextField(default="An official initiative of the Department of Higher Education, Government of Haryana to enable affiliated colleges to submit institutional data through structured online forms — replacing document-heavy processes with a transparent, automated and verifiable workflow.")
	brand_seal_cloudinary_url = models.URLField(max_length=1000, blank=True, default='')
	brand_seal_cloudinary_public_id = models.CharField(max_length=500, blank=True, default='')
	cta_register_text = models.CharField(max_length=100, default="Register Institution")
	cta_login_text = models.CharField(max_length=100, default="Institution Login")
	cta_manual_text = models.CharField(max_length=100, default="User Manual")
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		verbose_name = 'Hero Section Configuration'
		verbose_name_plural = 'Hero Section Configurations'

	def __str__(self):
		return f"Hero Config updated at {self.updated_at}"


class FormConfiguration(models.Model):
	college = models.OneToOneField(
		College,
		on_delete=models.CASCADE,
		related_name='form_configuration'
	)
	can_edit_profile = models.BooleanField(default=False)
	can_edit_assessment = models.BooleanField(default=False)
	can_edit_action_plan = models.BooleanField(default=False)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		verbose_name = 'Form Configuration'
		verbose_name_plural = 'Form Configurations'

	def __str__(self):
		return f"{self.college.name} - Profile: {self.can_edit_profile}, Assessment: {self.can_edit_assessment}, ActionPlan: {self.can_edit_action_plan}"


class SubmissionHistory(models.Model):
	college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='submission_histories')
	form_type = models.CharField(max_length=50)  # 'profile', 'assessment', 'action_plan'
	submitted_at = models.DateTimeField(auto_now_add=True)
	submitted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
	data = models.JSONField(help_text="Snapshot of the submitted form data")

	class Meta:
		ordering = ('-submitted_at',)
		verbose_name = 'Submission History'
		verbose_name_plural = 'Submission Histories'

	def __str__(self):
		return f"{self.college.name} - {self.form_type} resubmitted at {self.submitted_at}"



