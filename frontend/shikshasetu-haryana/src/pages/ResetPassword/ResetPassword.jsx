import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import styles from "./ResetPassword.module.css";
import InputField from "../../components/InputField/InputField";
import Button from "../../components/Button/Button";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { resetPassword, validateResetToken } from "../../services/api";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    password: "",
    confirm_password: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isValidating, setIsValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  const uid = searchParams.get("uid");
  const token = searchParams.get("token");

  // Validate token on component mount
  useEffect(() => {
    const validateToken = async () => {
      if (!uid || !token) {
        setApiError("Invalid reset link. Missing required parameters.");
        setIsValidating(false);
        return;
      }

      try {
        await validateResetToken({ uid, token });
        setTokenValid(true);
      } catch (err) {
        setApiError(
          err.message ||
            "This reset link is invalid or has expired. Please request a new one.",
        );
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, [uid, token]);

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

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 10) {
      newErrors.password = "Password must be at least 10 characters long";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one lowercase letter";
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = "Password must contain at least one digit";
    } else if (!/[^A-Za-z0-9]/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one special character";
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = "Please confirm your password";
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords do not match";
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
      await resetPassword({
        uid,
        token,
        password: formData.password,
        confirm_password: formData.confirm_password,
      });

      // Redirect to login
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Password reset successful. Please log in with your new password.",
        },
      });
    } catch (err) {
      if (err.errors && typeof err.errors === "object") {
        const fieldErrors = {};
        for (const [key, value] of Object.entries(err.errors)) {
          fieldErrors[key] = Array.isArray(value) ? value[0] : value;
        }
        setErrors(fieldErrors);
      }
      setApiError(
        err.message ||
          "Failed to reset password. Please try again or request a new reset link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isValidating) {
    return (
      <AuthLayout
        title="Verifying Reset Link"
        subtitle="Please wait while we verify your reset link..."
      >
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p>Validating your reset link...</p>
        </div>
      </AuthLayout>
    );
  }

  if (!tokenValid) {
    return (
      <AuthLayout
        title="Invalid Reset Link"
        subtitle="Unable to verify your password reset request"
      >
        <div className={styles.errorContainer}>
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => navigate("/forgot-password")}
            className={styles.submitBtn}
          >
            Request New Reset Link
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Enter your new password below"
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        <InputField
          label="New Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your new security password"
          error={errors.password}
          autoComplete="new-password"
          required
        />

        <InputField
          label="Confirm Password"
          type="password"
          name="confirm_password"
          value={formData.confirm_password}
          onChange={handleChange}
          placeholder="Re-enter your new password"
          error={errors.confirm_password}
          autoComplete="new-password"
          required
        />

        <div className={styles.passwordRequirements}>
          <p className={styles.requirementsTitle}>Password must contain:</p>
          <ul>
            <li className={/[A-Z]/.test(formData.password) ? styles.met : ""}>
              At least one uppercase letter
            </li>
            <li className={/[a-z]/.test(formData.password) ? styles.met : ""}>
              At least one lowercase letter
            </li>
            <li className={/\d/.test(formData.password) ? styles.met : ""}>
              At least one digit (0-9)
            </li>
            <li
              className={
                /[^A-Za-z0-9]/.test(formData.password) ? styles.met : ""
              }
            >
              At least one special character (!@#$%^&*)
            </li>
            <li className={formData.password.length >= 10 ? styles.met : ""}>
              Minimum 10 characters
            </li>
          </ul>
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          className={styles.submitBtn}
        >
          Reset Password
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
