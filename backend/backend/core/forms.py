"""
This module defines forms for creating and changing user instances in a Django application. The `UserCreationForm` is used for creating new users, ensuring that the password is entered correctly and securely. The `UserChangeForm` is used for updating existing user information, displaying the password as a read-only field to prevent accidental changes. Both forms are designed to work with a custom user model that includes fields such as email, phone number, college, role, first name, and last name. The forms also include validation logic to ensure data integrity and proper handling of user credentials.
"""

from django import forms
from django.contrib.auth.forms import ReadOnlyPasswordHashField

from .models import College, User


class UserCreationForm(forms.ModelForm):
    password1 = forms.CharField(label='Password', widget=forms.PasswordInput)
    password2 = forms.CharField(label='Confirm password', widget=forms.PasswordInput)

    class Meta:
        model = User
        fields = ('email', 'phone_number', 'college', 'role', 'first_name', 'last_name')

    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError('Passwords do not match.')
        return password2

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password1'])
        if commit:
            user.save()
            self.save_m2m()
        return user


class UserChangeForm(forms.ModelForm):
    password = ReadOnlyPasswordHashField(label='Password')

    class Meta:
        model = User
        fields = ('email', 'password', 'phone_number', 'college', 'role', 'first_name', 'last_name', 'is_active', 'is_staff')

    def clean_password(self):
        return self.initial['password']