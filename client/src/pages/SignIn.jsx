import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { apiClient } from '../services/apiClient';
import InputField from '../components/shared/InputField';
import { checkEmail } from '../utils/fieldRules';

// Login page component
export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const { openSession } = useSession();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password) {
      setFormError('Both email and password are required.');
      return;
    }

    setIsBusy(true);

    try {
      const response = await apiClient('/identity/authenticate', {
        method: 'POST',
        body: {
          email_address: email.trim().toLowerCase(),
          password: password,
        },
      });

      openSession(response.data.token, response.data.user);


      const roleDestination = {
        ADMIN: '/admin/overview',
        USER: '/stores',
        OWNER: '/my-store',
      };

      navigate(roleDestination[response.data.user.account_role] || '/');
    } catch (authError) {
      setFormError(authError.message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="auth-page" id="signin-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-brand-icon">◆</span>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your StoreHub account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" id="signin-form">
          {formError && (
            <div className="form-alert form-alert-danger" id="signin-error">
              {formError}
            </div>
          )}

          <InputField
            id="signin-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={setEmail}
            validationFn={checkEmail}
            placeholder="you@example.com"
            required
          />

          <InputField
            id="signin-password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
            required
          />

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isBusy}
            id="signin-submit"
          >
            {isBusy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="auth-link" id="goto-register">
              Create one here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
