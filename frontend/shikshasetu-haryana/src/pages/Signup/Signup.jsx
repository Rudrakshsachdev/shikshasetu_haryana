import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Signup.module.css';
import InputField from '../../components/InputField/InputField';
import Button from '../../components/Button/Button';
import AuthLayout from '../../components/AuthLayout/AuthLayout';

const STRENGTH_LEVELS = [
  { label: 'Weak',   color: '#DC2626' },
  { label: 'Fair',   color: '#F59E0B' },
  { label: 'Good',   color: '#10B981' },
  { label: 'Strong', color: '#059669' },
];

const Signup = () => {
  const [formData, setFormData] = useState({
    collegeName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculatePasswordStrength = (password) => {
    let score = 0;
    if (password.length > 7) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.collegeName) {
      newErrors.collegeName = 'Please select your institution';
    }
    if (!formData.email) {
      newErrors.email = 'Official college email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone) {
      newErrors.phone = 'Contact number is required';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Must be a valid 10-digit number';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Minimum 8 characters required';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    // TODO: Replace with actual API call
    setTimeout(() => {
      setIsSubmitting(false);
      console.log('Registration submitted:', formData);
    }, 2000);
  };

  const strengthLevel = passwordStrength > 0 ? STRENGTH_LEVELS[passwordStrength - 1] : null;

  return (
    <AuthLayout
      title="Institution Registration"
      subtitle="Create an account to access the official portal"
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {/* Institution selector */}
        <InputField
          label="College / Institution Name"
          type="select"
          name="collegeName"
          value={formData.collegeName}
          onChange={handleChange}
          error={errors.collegeName}
          required
        >
          <option value="" disabled>Select your institution</option>
          <option value="govt-pg-college">Govt. P.G. College, Sector-1, Panchkula</option>
          <option value="govt-college-ambala">Govt. College, Ambala Cantt</option>
          <option value="kurukshetra-university">Kurukshetra University</option>
          <option value="mdu-rohtak">Maharshi Dayanand University, Rohtak</option>
        </InputField>

        {/* Email + Phone row */}
        <div className={styles.formRow}>
          <InputField
            label="Official Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="principal@college.edu.in"
            error={errors.email}
            required
          />
          <InputField
            label="Phone Number"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="10-digit mobile"
            error={errors.phone}
            required
          />
        </div>

        {/* Password + Strength */}
        <InputField
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Minimum 8 characters"
          error={errors.password}
          required
        />

        {formData.password.length > 0 && strengthLevel && (
          <div className={styles.strengthRow}>
            <div className={styles.strengthTrack}>
              <div
                className={styles.strengthFill}
                style={{
                  width: `${(passwordStrength / 4) * 100}%`,
                  backgroundColor: strengthLevel.color,
                }}
              />
            </div>
            <span
              className={styles.strengthLabel}
              style={{ color: strengthLevel.color }}
            >
              {strengthLevel.label}
            </span>
          </div>
        )}

        {/* Confirm Password */}
        <InputField
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Repeat your password"
          error={errors.confirmPassword}
          required
        />

        {/* Submit */}
        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          className={styles.submitBtn}
        >
          Complete Registration
        </Button>

        <div className={styles.switchAuth}>
          <p>Already have an account? <Link to="/login">Sign In</Link></p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Signup;
