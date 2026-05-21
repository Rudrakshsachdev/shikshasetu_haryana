import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import styles from "./ForgotPassword.module.css";
import InputField from "../../components/InputField/InputField";
import { forgotPassword } from "../../services/api";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";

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
        navigate("/auth/login");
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
          <h2 className={styles.cardTitle}>Forgot Password</h2>
          <p className={styles.cardSubtitle}>
            Enter your official email to receive a password reset link.
          </p>
        </header>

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
            leftIcon={Mail}
            required
          />

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className={styles.btnSpinner} aria-hidden="true" />
                Sending Link...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>

          <div className={styles.switchAuth}>
            <p>
              Remember your password? <Link to="/auth/login">Sign In Here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
