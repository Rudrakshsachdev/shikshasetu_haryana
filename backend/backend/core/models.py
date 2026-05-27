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
		('Hisar', 'Hisar'), ('Jhajjar', 'Jhajjar'), ('Jind', 'Jind'),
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
		COMMITTEE = 'committee', 'Screening Committee'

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

