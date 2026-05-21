import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Phone, MapPin, Grid, Lock, Building2 } from "lucide-react";
import styles from "./Signup.module.css";
import InputField from "../../components/InputField/InputField";
import { fetchColleges } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getDefaultDashboardPath } from "../../utils/auth";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";

const Signup = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [colleges, setColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(true);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    collegeName: "",
    role: "",
    password: "",
    confirmPassword: "",
    termsAccepted: false,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setApiError("");

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName) {
      newErrors.fullName = "Full Name is required";
    }
    if (!formData.email) {
      newErrors.email = "Email Address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.phone) {
      newErrors.phone = "Mobile Number is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Must be a valid 10-digit number";
    }
    if (!formData.collegeName) {
      newErrors.collegeName = "Please select your institution";
    }
    if (!formData.role) {
      newErrors.role = "Please select a Role";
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
    if (!formData.termsAccepted) {
      newErrors.termsAccepted = "You must accept the Terms & Conditions";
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
      const nameParts = formData.fullName.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      const payload = {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        phone_number: formData.phone,
        college: parseInt(formData.collegeName, 10),
        role: formData.role,
        first_name: firstName,
        last_name: lastName,
      };

      const user = await register(payload);

      navigate(getDefaultDashboardPath(user?.role, user?.college?.code), { replace: true });
    } catch (err) {
      if (err.errors && typeof err.errors === "object") {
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

  return (
    <div className={styles.pageContainer}>
      <div className={styles.formCard}>
        <header className={styles.cardHeader}>
          <div className={styles.emblemsWrapper}>
            <img
              src={haryanaLogo}
              alt="Haryana Government Emblem"
              className={styles.sealIcon}
            />
            <span className={styles.emblemDivider}></span>
            <img src={hshecLogo} alt="HSHEC Logo" className={styles.sealIcon} />
          </div>
          <h2 className={styles.cardTitle}>Applicant Registration</h2>
          <p className={styles.cardSubtitle}>
            Please fill in the details below to register on the portal.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {apiError && (
            <div className={styles.apiError} role="alert">
              {apiError}
            </div>
          )}

          <InputField
            label="Full Name"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            error={errors.fullName}
            leftIcon={User}
            required
          />

          <div className={styles.formRow}>
            <InputField
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              error={errors.email}
              autoComplete="username"
              leftIcon={Mail}
              required
            />
            <InputField
              label="Mobile Number"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit mobile"
              error={errors.phone}
              autoComplete="tel"
              leftIcon={Phone}
              required
            />
          </div>

          <div className={styles.formRow}>
            <InputField
              label="Institution"
              type="select"
              name="collegeName"
              value={formData.collegeName}
              onChange={handleChange}
              error={errors.collegeName}
              leftIcon={Building2}
              required
            >
              <option value="" disabled>
                {collegesLoading
                  ? "Loading institutions..."
                  : "Select Institution"}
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
              leftIcon={Grid}
              required
            >
              <option value="" disabled>
                Select Role
              </option>
              <option value="principal">College Principal</option>
              <option value="admin">DHE Admin</option>
              <option value="committee">Screening Committee</option>
            </InputField>
          </div>

          <div className={styles.formRow}>
            <InputField
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              error={errors.password}
              autoComplete="new-password"
              leftIcon={Lock}
              required
            />
            <InputField
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat password"
              error={errors.confirmPassword}
              autoComplete="new-password"
              leftIcon={Lock}
              required
            />
          </div>

          <div className={styles.termsRow}>
            <input
              type="checkbox"
              id="termsAccepted"
              name="termsAccepted"
              className={styles.checkbox}
              checked={formData.termsAccepted}
              onChange={handleChange}
            />
            <label htmlFor="termsAccepted" className={styles.termsLabel}>
              I agree to the{" "}
              <Link to="/terms" className={styles.termsLink}>
                Terms & Conditions
              </Link>{" "}
              and acknowledge that my details are correct.
            </label>
          </div>
          {errors.termsAccepted && (
            <div
              className={styles.apiError}
              style={{ marginTop: "-1rem", padding: "0.25rem" }}
            >
              {errors.termsAccepted}
            </div>
          )}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registering..." : "REGISTER"}
          </button>

          <div className={styles.switchAuth}>
            <p>
              Already have an account?
              <Link to="/auth/login">Sign In</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
