import { useState } from 'react';

// Form input component with validation and style states
export default function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  validationFn,
  placeholder,
  maxLength,
  required,
  multiline,
}) {
  const [touched, setTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validation = touched && validationFn ? validationFn(value) : null;
  const hasError = validation && !validation.ok;

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={`input-field ${hasError ? 'input-field-error' : ''}`}>
      <label htmlFor={id} className="input-label">
        {label} {required && <span className="required-mark">*</span>}
      </label>
      <div className="input-container">
        {multiline ? (
          <textarea
            id={id}
            className="input-control textarea-control"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={placeholder}
            maxLength={maxLength}
            rows={3}
          />
        ) : (
          <input
            id={id}
            type={inputType}
            className="input-control"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={placeholder}
            maxLength={maxLength}
          />
        )}
        {type === 'password' && (
          <button
            type="button"
            className="toggle-visibility"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        )}
      </div>
      {hasError && <span className="input-error-note">{validation.note}</span>}
      {maxLength && (
        <span className="char-counter">
          {(value || '').length}/{maxLength}
        </span>
      )}
    </div>
  );
}
