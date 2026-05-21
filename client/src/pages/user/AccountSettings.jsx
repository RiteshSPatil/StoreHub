import { useState } from 'react';
import { useSession } from '../../hooks/useSession';
import { apiClient } from '../../services/apiClient';
import InputField from '../../components/shared/InputField';
import { checkPassword, runAllChecks } from '../../utils/fieldRules';

export default function AccountSettings() {
  const { currentUser } = useSession();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [isBusy, setIsBusy] = useState(false);

  async function handlePasswordChange(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (!currentPw) { setFeedback({ type: 'error', text: 'Current password is required.' }); return; }
    const v = runAllChecks([{ rule: checkPassword, value: newPw }]);
    if (!v.allClear) { setFeedback({ type: 'error', text: v.notes[0] }); return; }
    setIsBusy(true);
    try {
      await apiClient('/identity/credential', { method: 'PUT', body: { current_password: currentPw, new_password: newPw } });
      setFeedback({ type: 'success', text: 'Password updated successfully!' });
      setCurrentPw('');
      setNewPw('');
    } catch (err) { setFeedback({ type: 'error', text: err.message }); }
    finally { setIsBusy(false); }
  }

  return (
    <div className="page-container" id="account-settings-page">
      <div className="page-header">
        <h1 className="page-title">My Account</h1>
        <p className="page-desc">View your profile and update your password</p>
      </div>
      <div className="detail-card" id="profile-card">
        <div className="detail-avatar">{currentUser?.full_name?.charAt(0)?.toUpperCase()}</div>
        <h2 className="detail-name">{currentUser?.full_name}</h2>
        <span className={`role-badge role-${currentUser?.account_role?.toLowerCase()}`}>{currentUser?.account_role}</span>
        <div className="detail-fields">
          <div className="detail-row"><span className="detail-label">Email</span><span className="detail-value">{currentUser?.email_address}</span></div>
          <div className="detail-row"><span className="detail-label">Address</span><span className="detail-value">{currentUser?.street_address}</span></div>
        </div>
      </div>
      <div className="password-section" id="password-section">
        <h2 className="section-title">Update Password</h2>
        {feedback.text && <div className={`form-alert form-alert-${feedback.type === 'success' ? 'success' : 'danger'}`}>{feedback.text}</div>}
        <form onSubmit={handlePasswordChange} className="entry-form" id="password-form">
          <InputField id="current-pw" label="Current Password" type="password" value={currentPw} onChange={setCurrentPw} placeholder="Enter current password" required />
          <InputField id="new-pw" label="New Password" type="password" value={newPw} onChange={setNewPw} validationFn={checkPassword} placeholder="8-16 chars, uppercase + special" required />
          <button type="submit" className="btn btn-primary" disabled={isBusy} id="update-pw-btn">{isBusy ? 'Updating...' : 'Update Password'}</button>
        </form>
      </div>
    </div>
  );
}
