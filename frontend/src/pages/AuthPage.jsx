import { useState } from 'react';
import { Lock, UserPlus, AlertTriangle } from 'lucide-react';
import api from '../api/client';

export default function AuthPage({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Manager');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { name, email, password, role } : { email, password };
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('stockledger_token', data.token);
      localStorage.setItem('stockledger_user', JSON.stringify(data.user));
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, marginTop: '3rem' }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
          {isRegister ? <UserPlus size={22} /> : <Lock size={22} />}
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
            {isRegister ? 'Create Staff Account' : 'Staff Sign In'}
          </h1>
        </div>

        {error && (
          <div className="alert-error" role="alert" data-testid="auth-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                data-testid="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Work Email</label>
            <input
              id="auth-email"
              data-testid="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              data-testid="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-role">Role</label>
              <select
                id="auth-role"
                data-testid="auth-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
            data-testid="auth-submit"
          >
            {loading ? 'Please wait...' : isRegister ? 'Register & Continue' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-outline"
          style={{ width: '100%', marginTop: '0.75rem' }}
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
          data-testid="auth-toggle"
        >
          {isRegister ? 'Already have an account? Sign In' : 'Need a staff account? Register'}
        </button>
      </div>
    </div>
  );
}
