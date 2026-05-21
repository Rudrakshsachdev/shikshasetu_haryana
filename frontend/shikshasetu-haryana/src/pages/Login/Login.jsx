import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, Fingerprint } from "lucide-react";
import styles from "./Login.module.css";
import InputField from "../../components/InputField/InputField";
import { useAuth } from "../../context/AuthContext";
import { getDefaultDashboardPath } from "../../utils/auth";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setApiError("");

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = "Email or User ID is required";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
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
      const user = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate(getDefaultDashboardPath(user?.role, user?.college?.code), { replace: true });
    } catch (err) {
      if (err.errors && typeof err.errors === "object") {
        const fieldErrors = {};
        for (const [key, value] of Object.entries(err.errors)) {
          fieldErrors[key] = Array.isArray(value) ? value[0] : value;
        }
        setErrors(fieldErrors);
      }
      setApiError(
        err.message || "Login failed. Please check your credentials.",
      );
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
          <h2 className={styles.cardTitle}>Sign In to Your Account</h2>
          <p className={styles.cardSubtitle}>
            Access your portal dashboard using your registered credentials.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {apiError && (
            <div className={styles.apiError} role="alert">
              {apiError}
            </div>
          )}

          <InputField
            label="Email Address or User ID"
            type="text"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. principal@college.edu.in"
            error={errors.email}
            autoComplete="username"
            leftIcon={User}
            required
          />

          <InputField
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            error={errors.password}
            autoComplete="current-password"
            leftIcon={Lock}
            required
          />

          <div className={styles.formOptions}>
            <Link to="/auth/forgot-password" className={styles.forgotLink}>
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className={styles.btnSpinner} aria-hidden="true" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>

          <div className={styles.switchAuth}>
            <p>
              Don't have an account?
              <Link to="/auth/register">Register Here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
