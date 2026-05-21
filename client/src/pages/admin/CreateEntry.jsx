import { useState } from 'react';
import { apiClient } from '../../services/apiClient';
import InputField from '../../components/shared/InputField';
import { checkName, checkEmail, checkPassword, checkAddress, runAllChecks } from '../../utils/fieldRules';

export default function CreateEntry() {
  const [entryType, setEntryType] = useState('user');
  const [userData, setUserData] = useState({ full_name: '', email_address: '', password: '', street_address: '', account_role: 'USER' });
  const [storeData, setStoreData] = useState({ store_name: '', email_contact: '', street_address: '', owner_email: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [isBusy, setIsBusy] = useState(false);

  function updateUser(field, value) { setUserData((p) => ({ ...p, [field]: value })); }
  function updateStore(field, value) { setStoreData((p) => ({ ...p, [field]: value })); }

  async function handleUserSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    const v = runAllChecks([
      { rule: checkName, value: userData.full_name }, { rule: checkEmail, value: userData.email_address },
      { rule: checkPassword, value: userData.password }, { rule: checkAddress, value: userData.street_address },
    ]);
    if (!v.allClear) { setFeedback({ type: 'error', text: v.notes[0] }); return; }
    setIsBusy(true);
    try {
      await apiClient('/platform/people', { method: 'POST', body: userData });
      setFeedback({ type: 'success', text: 'User created successfully!' });
      setUserData({ full_name: '', email_address: '', password: '', street_address: '', account_role: 'USER' });
    } catch (err) { setFeedback({ type: 'error', text: err.message }); }
    finally { setIsBusy(false); }
  }

  async function handleStoreSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    const v = runAllChecks([
      { rule: checkName, value: storeData.store_name }, { rule: checkEmail, value: storeData.email_contact },
      { rule: checkAddress, value: storeData.street_address },
    ]);
    if (!v.allClear) { setFeedback({ type: 'error', text: v.notes[0] }); return; }
    setIsBusy(true);
    try {
      await apiClient('/outlets', { method: 'POST', body: storeData });
      setFeedback({ type: 'success', text: 'Store created successfully!' });
      setStoreData({ store_name: '', email_contact: '', street_address: '', owner_email: '' });
    } catch (err) { setFeedback({ type: 'error', text: err.message }); }
    finally { setIsBusy(false); }
  }

  return (
    <div className="page-container" id="create-entry-page">
      <div className="page-header">
        <h1 className="page-title">Add New Entry</h1>
        <p className="page-desc">Create a new user or store on the platform</p>
      </div>
      <div className="tab-switcher" id="entry-type-tabs">
        <button className={`tab-btn ${entryType === 'user' ? 'tab-active' : ''}`} onClick={() => setEntryType('user')} id="tab-user">Add User</button>
        <button className={`tab-btn ${entryType === 'store' ? 'tab-active' : ''}`} onClick={() => setEntryType('store')} id="tab-store">Add Store</button>
      </div>

      {feedback.text && <div className={`form-alert form-alert-${feedback.type === 'success' ? 'success' : 'danger'}`}>{feedback.text}</div>}

      {entryType === 'user' ? (
        <form onSubmit={handleUserSubmit} className="entry-form" id="create-user-form">
          <InputField id="cu-name" label="Full Name" value={userData.full_name} onChange={(v) => updateUser('full_name', v)} validationFn={checkName} placeholder="Min 20 characters" maxLength={60} required />
          <InputField id="cu-email" label="Email" type="email" value={userData.email_address} onChange={(v) => updateUser('email_address', v)} validationFn={checkEmail} placeholder="user@example.com" required />
          <InputField id="cu-password" label="Password" type="password" value={userData.password} onChange={(v) => updateUser('password', v)} validationFn={checkPassword} placeholder="8-16 chars" required />
          <InputField id="cu-address" label="Address" value={userData.street_address} onChange={(v) => updateUser('street_address', v)} validationFn={checkAddress} placeholder="Full address" maxLength={400} multiline required />
          <div className="input-field">
            <label className="input-label" htmlFor="cu-role">Role *</label>
            <select id="cu-role" className="input-control" value={userData.account_role} onChange={(e) => updateUser('account_role', e.target.value)}>
              <option value="USER">Normal User</option>
              <option value="ADMIN">Admin</option>
              <option value="OWNER">Store Owner</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={isBusy} id="create-user-submit">{isBusy ? 'Creating...' : 'Create User'}</button>
        </form>
      ) : (
        <form onSubmit={handleStoreSubmit} className="entry-form" id="create-store-form">
          <InputField id="cs-name" label="Store Name" value={storeData.store_name} onChange={(v) => updateStore('store_name', v)} validationFn={checkName} placeholder="Min 20 characters" maxLength={60} required />
          <InputField id="cs-email" label="Store Email" type="email" value={storeData.email_contact} onChange={(v) => updateStore('email_contact', v)} validationFn={checkEmail} placeholder="store@example.com" required />
          <InputField id="cs-address" label="Store Address" value={storeData.street_address} onChange={(v) => updateStore('street_address', v)} validationFn={checkAddress} placeholder="Full address" maxLength={400} multiline required />
          <InputField id="cs-owner" label="Owner Email (optional)" type="email" value={storeData.owner_email} onChange={(v) => updateStore('owner_email', v)} placeholder="owner@example.com (must have OWNER role)" />
          <button type="submit" className="btn btn-primary btn-full" disabled={isBusy} id="create-store-submit">{isBusy ? 'Creating...' : 'Create Store'}</button>
        </form>
      )}
    </div>
  );
}
