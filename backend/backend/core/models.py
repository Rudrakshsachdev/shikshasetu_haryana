from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models


class College(models.Model):
	name = models.CharField(max_length=255, unique=True)
	code = models.SlugField(max_length=80, unique=True)
	is_active = models.BooleanField(default=True)
	sort_order = models.PositiveIntegerField(default=0)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ('sort_order', 'name')

	def __str__(self):
		return self.name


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
	phone_number = models.CharField(max_length=15, validators=[phone_validator])
	role = models.CharField(max_length=20, choices=Role.choices, default=Role.PRINCIPAL)
	is_active = models.BooleanField(default=True)
	is_staff = models.BooleanField(default=False)
	date_joined = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	objects = UserManager()

	USERNAME_FIELD = 'email'
	REQUIRED_FIELDS = ['phone_number']

	class Meta:
		ordering = ('-date_joined',)

	def __str__(self):
		return self.email
