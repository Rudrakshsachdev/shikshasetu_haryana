import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Signup.module.css";
import InputField from "../../components/InputField/InputField";
import Button from "../../components/Button/Button";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { registerUser, fetchColleges } from "../../services/api";

const STRENGTH_LEVELS = [
  { label: "Weak", color: "#DC2626" },
  { label: "Fair", color: "#F59E0B" },
  { label: "Good", color: "#10B981" },
  { label: "Strong", color: "#059669" },
];

const Signup = () => {
  const navigate = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(true);

  const [formData, setFormData] = useState({
    collegeName: "",
    role: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [apiError, setApiError] = useState("");

  // Fetch colleges from the backend on mount
  useEffect(() => {
    let cancelled = false;
    const loadColleges = async () => {
      try {
        const data = await fetchColleges();
        if (!cancelled) setColleges(data);
      } catch (err) {
        console.error("Failed to fetch colleges:", err);
      } finally {
        if (!cancelled) setCollegesLoading(false);
      }
    };
    loadColleges();
    return () => {
      cancelled = true;
    };
  }, []);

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
    setApiError("");

    if (name === "password") {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.collegeName) {
      newErrors.collegeName = "Please select your institution";
    }
    if (!formData.role) {
      newErrors.role = "Please select your role";
    }
    if (!formData.email) {
      newErrors.email = "Official college email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.phone) {
      newErrors.phone = "Contact number is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Must be a valid 10-digit number";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Minimum 8 characters required";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      // Map frontend field names to backend expected payload
      const payload = {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        phone_number: formData.phone,
        college: parseInt(formData.collegeName, 10), // Backend expects the college ID
        role: formData.role,
      };

      const data = await registerUser(payload);

      localStorage.setItem("user", JSON.stringify(data.user));

      navigate(
        data.user?.role === "admin" ? "/admin/dashboard" : "/dashboard",
        { replace: true },
      );
    } catch (err) {
      if (err.errors && typeof err.errors === "object") {
        // Map backend field names back to frontend field names
        const fieldMap = {
          email: "email",
          password: "password",
          confirm_password: "confirmPassword",
          phone_number: "phone",
          college: "collegeName",
          role: "role",
        };
        const fieldErrors = {};
        for (const [key, value] of Object.entries(err.errors)) {
          const frontendKey = fieldMap[key] || key;
          fieldErrors[frontendKey] = Array.isArray(value) ? value[0] : value;
        }
        setErrors(fieldErrors);
      }
      setApiError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const strengthLevel =
    passwordStrength > 0 ? STRENGTH_LEVELS[passwordStrength - 1] : null;

  return (
    <AuthLayout
      title="Institution Registration"
      subtitle="Create an account to access the official portal"
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        {/* Institution selector — dynamic from backend */}
        <InputField
          label="College / Institution Name"
          type="select"
          name="collegeName"
          value={formData.collegeName}
          onChange={handleChange}
          error={errors.collegeName}
          required
        >
          <option value="" disabled>
            {collegesLoading
              ? "Loading institutions..."
              : "Select your institution"}
          </option>
          {colleges.map((college) => (
            <option key={college.id} value={college.id}>
              {college.name}
            </option>
          ))}
        </InputField>

        <InputField
          label="Role"
          type="select"
          name="role"
          value={formData.role}
          onChange={handleChange}
          error={errors.role}
          required
        >
          <option value="" disabled>
            Select your role
          </option>
          <option value="student">Student</option>
          <option value="authority">Authority</option>
          <option value="admin">Admin</option>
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
            autoComplete="username"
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
            autoComplete="tel"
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
          autoComplete="new-password"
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
          autoComplete="new-password"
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
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Signup;
