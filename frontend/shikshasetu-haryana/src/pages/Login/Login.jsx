import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Login.module.css";
import InputField from "../../components/InputField/InputField";
import Button from "../../components/Button/Button";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { loginUser } from "../../services/api";

const Login = () => {
  const navigate = useNavigate();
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
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid official email address";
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
      const data = await loginUser({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      // Store tokens in localStorage
      localStorage.setItem("access_token", data.tokens.access);
      localStorage.setItem("refresh_token", data.tokens.refresh);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate(
        data.user?.role === "admin" ? "/admin/dashboard" : "/dashboard",
        { replace: true },
      );
    } catch (err) {
      if (err.errors && typeof err.errors === "object") {
        // Map field-level errors from the backend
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
    <AuthLayout
      title="Portal Login"
      subtitle="Sign in with your institutional credentials to continue"
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        <InputField
          label="Official Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="e.g. principal@college.edu.in"
          error={errors.email}
          autoComplete="username"
          required
        />

        <InputField
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your security password"
          error={errors.password}
          autoComplete="current-password"
          required
        />

        <div className={styles.formOptions}>
          <label className={styles.rememberMe}>
            <input type="checkbox" className={styles.checkbox} />
            <span>Remember this device</span>
          </label>
          <Link to="#" className={styles.forgotLink}>
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          className={styles.submitBtn}
        >
          Sign In to Portal
        </Button>

        <div className={styles.switchAuth}>
          <p>
            Institution not registered? <Link to="/signup">Register Now</Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
