'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import styles from './admin.module.css';
import PasswordInput from '@/components/PasswordInput';

export default function AccountSettings() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    createClient().auth.getUser().then(({ data, error }) => {
      if (error) setMessage(error.message);
      else setEmail(data.user?.email ?? '');
    });
  }, []);
  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== confirmation || password.length < 12) {
      setMessage('Use at least 12 characters and confirm the same password.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setConfirmation('');
      setMessage('Password updated.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update password.');
    } finally { setBusy(false); }
  };
  return <section className={styles.formCard}>
    <h2 className="serif-title">Account settings</h2>
    <p>Manage your own administrator account.</p>
    <div className="form-group">
      <label className="form-label" htmlFor="account-email">Email</label>
      <input id="account-email" className="form-input" value={email} readOnly />
    </div>
    <form onSubmit={changePassword}>
      <div className="form-group">
        <label className="form-label" htmlFor="account-password">New password</label>
        <PasswordInput id="account-password" className="form-input" autoComplete="new-password" minLength={12} required value={password} onChange={event => setPassword(event.target.value)} showLabel="Show" hideLabel="Hide" />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="account-confirmation">Confirm password</label>
        <PasswordInput id="account-confirmation" className="form-input" autoComplete="new-password" required value={confirmation} onChange={event => setConfirmation(event.target.value)} showLabel="Show" hideLabel="Hide" />
      </div>
      <button className="btn-minimal" disabled={busy || !email} type="submit">{busy ? 'Saving…' : 'Update password'}</button>
    </form>
    {message && <p role="status">{message}</p>}
  </section>;
}
