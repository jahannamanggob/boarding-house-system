import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Register, { BrandMark, GoogleIcon } from './Register'

const AUTH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Nunito:wght@800;900&display=swap');

:root:has(.auth-page) {
  color-scheme: dark;
  background: #191919;
}

#root:has(> .auth-page) {
  width: 100%;
  max-width: none;
  border-inline: 0;
  text-align: left;
}

.auth-page {
  --stone: #e0dcd1;
  --sage: #a9b8a3;
  --muted: rgba(224, 220, 209, 0.7);
  --glass: rgba(224, 220, 209, 0.06);
  --glass-border: rgba(224, 220, 209, 0.34);
  --line: rgba(224, 220, 209, 0.14);
  --btn-top: #52634e;
  --btn-bottom: #3f4a3b;
  --btn-top-hover: #5f7359;
  --btn-bottom-hover: #485643;
  --font-body: 'Manrope', system-ui, 'Segoe UI', Roboto, sans-serif;
  --font-display: 'Minimal Bold', 'Nunito', 'Manrope', system-ui, sans-serif;

  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  font-family: var(--font-body);
  color: var(--stone);
  text-align: left;
  letter-spacing: normal;
  background:
    radial-gradient(circle at 88% 0%, rgba(70, 82, 66, 0.5), transparent 45%),
    radial-gradient(circle at 8% 100%, rgba(70, 82, 66, 0.3), transparent 50%),
    linear-gradient(145deg, #191919 0%, #20251f 55%, #191919 100%);
  background-attachment: fixed;
}

.auth-page * { box-sizing: border-box; }

.auth-page .auth-card {
  width: 100%;
  max-width: 440px;
  padding: 40px;
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  backdrop-filter: blur(16px) saturate(130%);
}

.auth-page .auth-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 28px;
}

.auth-page .auth-brand-mark {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  margin-bottom: 16px;
  border-radius: 16px;
  border: 1px solid rgba(224, 220, 209, 0.32);
  background: linear-gradient(180deg, var(--btn-top), var(--btn-bottom));
  color: var(--stone);
}

.auth-page h1 {
  margin: 0 0 20px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.7rem;
  line-height: 1.15;
  letter-spacing: normal;
  color: var(--stone);
}

.auth-page h2 {
  margin: 0 0 6px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 1.2rem;
  letter-spacing: normal;
  color: var(--stone);
}

.auth-page p { margin: 0; color: var(--muted); line-height: 1.5; }

.auth-page .auth-form { display: flex; flex-direction: column; gap: 22px; }
.auth-page .auth-field { display: flex; flex-direction: column; gap: 8px; }
.auth-page label { font-size: 0.9rem; font-weight: 600; color: var(--stone); }

.auth-page input {
  width: 100%;
  padding: 13px 16px;
  font: inherit;
  color: var(--stone);
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(224, 220, 209, 0.3);
  border-radius: 12px;
}

.auth-page input::placeholder { color: var(--muted); }
.auth-page input:focus-visible { outline: 2px solid var(--sage); outline-offset: 1px; }

.auth-page button {
  width: 100%;
  padding: 13px 20px;
  font: inherit;
  font-weight: 700;
  color: var(--stone);
  background: linear-gradient(180deg, var(--btn-top), var(--btn-bottom));
  border: 1px solid rgba(224, 220, 209, 0.32);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.auth-page button:hover:not(:disabled) {
  background: linear-gradient(180deg, var(--btn-top-hover), var(--btn-bottom-hover));
  border-color: rgba(224, 220, 209, 0.5);
}

.auth-page button:focus-visible { outline: 2px solid var(--stone); outline-offset: 2px; }
.auth-page button:disabled { opacity: 0.6; cursor: not-allowed; }

.auth-page .auth-secondary {
  background: transparent;
  box-shadow: none;
  border-color: rgba(224, 220, 209, 0.4);
}

.auth-page .auth-secondary:hover:not(:disabled) {
  background: rgba(224, 220, 209, 0.1);
  border-color: var(--stone);
}

.auth-page .auth-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(224, 220, 209, 0.1);
  box-shadow: none;
}

.auth-page .auth-google:hover:not(:disabled) {
  background: rgba(224, 220, 209, 0.18);
  border-color: var(--stone);
}

.auth-page .auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 5px;
  margin-bottom: 28px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--line);
  border-radius: 14px;
}

.auth-page .auth-tab {
  padding: 10px 8px;
  font-size: 0.85rem;
  color: var(--muted);
  background: transparent;
  border-color: transparent;
  box-shadow: none;
}

.auth-page .auth-tab:hover:not(:disabled):not([aria-pressed='true']) {
  background: rgba(224, 220, 209, 0.08);
  border-color: transparent;
}

.auth-page .auth-tab[aria-pressed='true'] {
  color: var(--stone);
  background: linear-gradient(180deg, var(--btn-top), var(--btn-bottom));
  border-color: rgba(224, 220, 209, 0.32);
}

.auth-page .auth-row {
  display: flex;
  justify-content: flex-end;
  margin-top: -10px;
}

.auth-page .auth-link {
  width: auto;
  padding: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--sage);
  text-decoration: underline;
  background: none;
  border: 0;
  box-shadow: none;
}

.auth-page .auth-link:hover:not(:disabled) {
  color: var(--stone);
  background: none;
  border-color: transparent;
}

.auth-page .auth-divider {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 24px 0;
  font-size: 0.85rem;
  color: var(--muted);
}

.auth-page .auth-divider::before,
.auth-page .auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--line);
}

.auth-page .auth-message {
  margin: 22px 0 0;
  padding: 12px 16px;
  color: var(--stone);
  background: rgba(201, 120, 107, 0.14);
  border: 1px solid rgba(201, 120, 107, 0.35);
  border-left: 4px solid #c9786b;
  border-radius: 12px;
}

.auth-page .auth-message--success {
  background: rgba(169, 184, 163, 0.14);
  border-color: rgba(169, 184, 163, 0.35);
  border-left-color: var(--sage);
}

.auth-page .auth-footer {
  margin-top: 28px;
  padding-top: 28px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: center;
}

@media (max-width: 480px) {
  .auth-page { padding: 20px 14px; }
  .auth-page .auth-card { padding: 28px 22px; }
}
`

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('login')
  const [loginAs, setLoginAs] = useState('tenant')

  function notify(text, type = 'error') {
    setMessage(text)
    setMessageType(type)
  }

  function go(nextView) {
    setMessage('')
    setView(nextView)
  }

  function chooseMode(mode) {
    setMessage('')
    setLoginAs(mode)
  }

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      notify(error.message)
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, approval_status')
      .eq('id', data.user.id)
      .single()

    if (profileError) {
      await supabase.auth.signOut()
      notify('Unable to check your account. Please try again.')
      setLoading(false)
      return
    }

    if (loginAs === 'admin' && profile.role !== 'admin') {
      await supabase.auth.signOut()
      notify('This account does not have admin access.')
      setLoading(false)
      return
    }

    if (profile.role === 'tenant' && profile.approval_status !== 'approved') {
      await supabase.auth.signOut()

      if (profile.approval_status === 'rejected') {
        notify('Your registration was rejected. Please contact the admin.')
      } else {
        notify('Your account is still waiting for admin approval.')
      }

      setLoading(false)
      return
    }

    notify('Login successful!', 'success')
    setLoading(false)
  }

  async function handleGoogle() {
    setMessage('')

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })

    if (error) {
      notify(error.message)
    }
  }

  async function handleForgot(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    })

    setLoading(false)

    if (error) {
      notify(error.message)
    } else {
      notify(
        'If an account exists for that email, a reset link has been sent.',
        'success'
      )
    }
  }

  const messageBlock = message && (
    <p
      className={`auth-message${
        messageType === 'success' ? ' auth-message--success' : ''
      }`}
      role={messageType === 'success' ? 'status' : 'alert'}
    >
      {message}
    </p>
  )

  let content

  if (view === 'register') {
    content = <Register onBack={() => go('login')} />
  } else if (view === 'forgot') {
    content = (
      <div className="auth-card">
        <div className="auth-brand">
          <BrandMark />
          <h1>Boarding House</h1>
          <h2>Reset Your Password</h2>
          <p>Enter your email and we'll send you a reset link.</p>
        </div>

        <form className="auth-form" onSubmit={handleForgot}>
          <div className="auth-field">
            <label htmlFor="forgot-email">Email Address</label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        {messageBlock}

        <div className="auth-footer">
          <button
            type="button"
            className="auth-secondary"
            onClick={() => go('login')}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  } else {
    content = (
      <div className="auth-card">
        <div className="auth-brand">
          <BrandMark />
          <h1>Boarding House</h1>
          <h2>Welcome Back</h2>
          <p>
            {loginAs === 'admin'
              ? 'Log in as an administrator.'
              : 'Log in to your account.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className="auth-tab"
            aria-pressed={loginAs === 'tenant'}
            onClick={() => chooseMode('tenant')}
          >
            Login as Tenant
          </button>

          <button
            type="button"
            className="auth-tab"
            aria-pressed={loginAs === 'admin'}
            onClick={() => chooseMode('admin')}
          >
            Login as Admin
          </button>
        </div>

        <form className="auth-form" onSubmit={handleLogin}>
          <div className="auth-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="auth-row">
            <button
              type="button"
              className="auth-link"
              onClick={() => go('forgot')}
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={loading}>
            {loading
              ? 'Logging in...'
              : loginAs === 'admin'
                ? 'Login as Admin'
                : 'Login'}
          </button>
        </form>

        {loginAs === 'tenant' && (
          <>
            <div className="auth-divider">or</div>

            <button
              type="button"
              className="auth-google"
              onClick={handleGoogle}
            >
              <GoogleIcon />
              Continue with Google
            </button>
          </>
        )}

        {messageBlock}

        {loginAs === 'tenant' && (
          <div className="auth-footer">
            <p>Don't have an account yet?</p>

            <button
              type="button"
              className="auth-secondary"
              onClick={() => go('register')}
            >
              Register as Tenant
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <style>{AUTH_CSS}</style>
      <div className="auth-page">{content}</div>
    </>
  )
}

export function ResetPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (password !== confirm) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({ password })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setDone(true)
    setMessage('Your password has been updated.')
  }

  return (
    <>
      <style>{AUTH_CSS}</style>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-brand">
            <BrandMark />
            <h1>Boarding House</h1>
            <h2>Set a New Password</h2>
            <p>Choose a new password for your account.</p>
          </div>

          {done ? (
            <>
              <p className="auth-message auth-message--success" role="status">
                {message}
              </p>

              <div className="auth-footer">
                <button type="button" onClick={onDone}>
                  Continue
                </button>
              </div>
            </>
          ) : (
            <>
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-field">
                  <label htmlFor="new-password">New Password</label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Update Password'}
                </button>
              </form>

              {message && (
                <p className="auth-message" role="alert">
                  {message}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default Login