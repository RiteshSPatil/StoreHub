import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { apiClient } from '../services/apiClient';
import InputField from '../components/shared/InputField';
import { checkName, checkEmail, checkPassword, checkAddress, runAllChecks } from '../utils/fieldRules';

// Registration page component
export default function Register() {
  const [formData, setFormData] = useState({
    full_name: '',
    email_address: '',
    password: '',
    street_address: '',
  });
  const [formError, setFormError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const { openSession } = useSession();
  const navigate = useNavigate();

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const validation = runAllChecks([
      { rule: checkName, value: formData.full_name },
      { rule: checkEmail, value: formData.email_address },
      { rule: checkPassword, value: formData.password },
      { rule: checkAddress, value: formData.street_address },
    ]);

    if (!validation.allClear) {
      setFormError(validation.notes[0]);
      return;
    }

    setIsBusy(true);

    try {
      const response = await apiClient('/identity/register', {
        method: 'POST',
        body: {
          full_name: formData.full_name.trim(),
          email_address: formData.email_address.trim().toLowerCase(),
          password: formData.password,
          street_address: formData.street_address.trim(),
        },
      });

      openSession(response.data.token, response.data.user);
      navigate('/stores');
    } catch (regError) {
      setFormError(regError.message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="auth-page" id="register-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <span className="auth-brand-icon">◆</span>
          <h1 className="auth-title">Create Your Account</h1>
          <p className="auth-subtitle">Join StoreHub and start rating stores</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" id="register-form">
          {formError && (
            <div className="form-alert form-alert-danger" id="register-error">
              {formError}
            </div>
          )}

          <InputField
            id="reg-name"
            label="Full Name"
            value={formData.full_name}
            onChange={(v) => updateField('full_name', v)}
            validationFn={checkName}
            placeholder="Enter your full name (min 20 characters)"
            maxLength={60}
            required
          />

          <InputField
            id="reg-email"
            label="Email Address"
            type="email"
            value={formData.email_address}
            onChange={(v) => updateField('email_address', v)}
            validationFn={checkEmail}
            placeholder="you@example.com"
            required
          />

          <InputField
            id="reg-password"
            label="Password"
            type="password"
            value={formData.password}
            onChange={(v) => updateField('password', v)}
            validationFn={checkPassword}
            placeholder="8-16 chars, uppercase + special"
            required
          />

          <InputField
            id="reg-address"
            label="Address"
            value={formData.street_address}
            onChange={(v) => updateField('street_address', v)}
            validationFn={checkAddress}
            placeholder="Enter your full address"
            maxLength={400}
            multiline
            required
          />

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isBusy}
            id="register-submit"
          >
            {isBusy ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/signin" className="auth-link" id="goto-signin">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
