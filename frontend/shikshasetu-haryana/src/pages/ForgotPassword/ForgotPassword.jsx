import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./ForgotPassword.module.css";
import InputField from "../../components/InputField/InputField";
import Button from "../../components/Button/Button";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { forgotPassword } from "../../services/api";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { value } = e.target;
    setEmail(value);
    setApiError("");

    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError("");
    setSuccessMessage("");

    try {
      await forgotPassword({
        email: email.trim().toLowerCase(),
      });

      setSuccessMessage(
        "If an account exists with this email, you will receive a password reset link shortly.",
      );
      setEmail("");

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      // Backend returns generic message for security, so we don't need to process errors differently
      setSuccessMessage(
        "If an account exists with this email, you will receive a password reset link shortly.",
      );
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Enter your email address to receive a password reset link"
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {successMessage && (
          <div className={styles.successMessage} role="alert">
            {successMessage}
          </div>
        )}

        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        <InputField
          label="Official Email Address"
          type="email"
          name="email"
          value={email}
          onChange={handleChange}
          placeholder="e.g. principal@college.edu.in"
          error={errors.email}
          autoComplete="email"
          required
        />

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          className={styles.submitBtn}
        >
          Send Reset Link
        </Button>

        <div className={styles.switchAuth}>
          <p>
            Remember your password? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
