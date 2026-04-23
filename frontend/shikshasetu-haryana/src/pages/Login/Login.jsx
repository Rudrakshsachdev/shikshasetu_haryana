import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Login.module.css';
import InputField from '../../components/InputField/InputField';
import Button from '../../components/Button/Button';
import AuthLayout from '../../components/AuthLayout/AuthLayout';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid official email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      // Simulate API call
      setTimeout(() => {
        setIsSubmitting(false);
        console.log('Login submitted:', formData);
      }, 1500);
    }
  };

  return (
    <AuthLayout 
      title="Portal Login" 
      subtitle="Sign in with your institutional credentials to continue"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <InputField
          label="Official Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="e.g. principal@college.edu.in"
          error={errors.email}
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
          required
        />
        
        <div className={styles.formOptions}>
          <label className={styles.rememberMe}>
            <input type="checkbox" className={styles.checkbox} />
            <span>Remember this device</span>
          </label>
          <Link to="#" className={styles.forgotLink}>Forgot Password?</Link>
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
