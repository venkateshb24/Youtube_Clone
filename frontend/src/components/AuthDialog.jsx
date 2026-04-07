import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const initialRegister = {
  name: '',
  email: '',
  password: '',
  channelName: '',
};

const initialLogin = {
  email: '',
  password: '',
};

export default function AuthDialog({ open, onClose }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const { login, register } = useAuth();

  if (!open) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      if (mode === 'login') {
        await login(loginForm);
      } else {
        await register(registerForm);
      }
      onClose();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not complete authentication');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog-panel" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-copy">
          <p className="eyebrow">Join PulseTube</p>
          <h2>{mode === 'login' ? 'Come back to your channel' : 'Create your creator identity'}</h2>
          <p>
            {mode === 'login'
              ? 'Sync your library, drop comments, and manage uploads.'
              : 'Set up a polished profile and start publishing videos right away.'}
          </p>
        </div>

        <form className="dialog-form" onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <>
              <label>
                Name
                <input
                  value={registerForm.name}
                  onChange={(event) =>
                    setRegisterForm((current) => ({ ...current, name: event.target.value }))
                  }
                  required
                />
              </label>
              <label>
                Channel name
                <input
                  value={registerForm.channelName}
                  onChange={(event) =>
                    setRegisterForm((current) => ({
                      ...current,
                      channelName: event.target.value,
                    }))
                  }
                  required
                />
              </label>
            </>
          ) : null}

          <label>
            Email
            <input
              type="email"
              value={mode === 'login' ? loginForm.email : registerForm.email}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginForm((current) => ({ ...current, email: event.target.value }))
                  : setRegisterForm((current) => ({ ...current, email: event.target.value }))
              }
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={mode === 'login' ? loginForm.password : registerForm.password}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginForm((current) => ({ ...current, password: event.target.value }))
                  : setRegisterForm((current) => ({ ...current, password: event.target.value }))
              }
              required
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="primary-button" disabled={busy} type="submit">
            {busy ? 'Working...' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>

          <button
            className="ghost-button"
            type="button"
            onClick={() => setMode((current) => (current === 'login' ? 'register' : 'login'))}
          >
            {mode === 'login' ? 'Need an account?' : 'Already have an account?'}
          </button>
        </form>
      </div>
    </div>
  );
}
