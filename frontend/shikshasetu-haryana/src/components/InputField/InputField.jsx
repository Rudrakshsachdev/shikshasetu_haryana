import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import styles from './InputField.module.css';

const InputField = ({
  label,
  type = 'text',
  id,
  name,
  value,
  onChange,
  placeholder,
  error,
  success,
  required = false,
  className = '',
  helperText,
  leftIcon: LeftIcon,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className={`${styles.inputGroup} ${className} ${isFocused ? styles.focused : ''}`}>
      {label && (
        <label htmlFor={id || name} className={styles.label}>
          {label} {required && <span className={styles.required}>*</span>}
        </label>
      )}
      
      <div className={styles.inputWrapper}>
        {LeftIcon && (
          <div className={styles.leftIconWrapper}>
            <LeftIcon size={18} className={styles.leftIcon} />
          </div>
        )}
        {type === 'select' ? (
          <select
            id={id || name}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={`
              ${styles.input} 
              ${error ? styles.inputError : ''} 
              ${success ? styles.inputSuccess : ''}
              ${styles.select}
              ${LeftIcon ? styles.inputWithLeftIcon : ''}
            `}
            required={required}
            {...props}
          >
            {props.children}
          </select>
        ) : (
          <input
            id={id || name}
            name={name}
            type={inputType}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className={`
              ${styles.input} 
              ${error ? styles.inputError : ''} 
              ${success ? styles.inputSuccess : ''}
              ${(isPassword || error || success) ? styles.inputWithIcon : ''}
              ${LeftIcon ? styles.inputWithLeftIcon : ''}
            `}
            required={required}
            {...props}
          />
        )}
        
        <div className={styles.actionIcons}>
          {success && !error && !isPassword && (
            <CheckCircle2 size={18} className={styles.successIcon} />
          )}
          {error && (
            <AlertCircle size={18} className={styles.errorIcon} />
          )}
          {isPassword && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={togglePasswordVisibility}
              tabIndex="-1"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
      </div>
      
      {(error || helperText) && (
        <div className={styles.footer}>
          {error ? (
            <span className={styles.errorMessage}>{error}</span>
          ) : (
            helperText && <span className={styles.helperText}>{helperText}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default InputField;
