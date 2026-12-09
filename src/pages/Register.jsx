import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function BrandMark() {
  return (
    <span className="auth-brand-mark">
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
        <path d="M16 9h2a2 2 0 0 1 2 2v10" />
        <path d="M3 21h18" />
        <path d="M8 7h4" />
        <path d="M8 11h4" />
        <path d="M8 15h4" />
      </svg>
    </span>
  )
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

function Register({ onBack }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          contact_number: contactNumber
        }
      }
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage(
        'Registration successful! Your account is waiting for admin approval.'
      )
      setFullName('')
      setEmail('')
      setContactNumber('')
      setPassword('')
    }
  }

  async function handleGoogle() {
    setMessage('')

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })

    if (error) {
      setMessage(error.message)
    }
  }

  const isSuccess = message.startsWith('Registration successful')

  return (
    <div className="auth-card">
      <div className="auth-brand">
        <BrandMark />
        <h1>Boarding House</h1>
        <h2>Create an Account</h2>
        <p>Register as a tenant.</p>
      </div>

      <form className="auth-form" onSubmit={handleRegister}>
        <div className="auth-field">
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="reg-contact">Contact Number</label>
          <input
            id="reg-contact"
            type="tel"
            autoComplete="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>

      <div className="auth-divider">or</div>

      <button
        type="button"
        className="auth-google"
        onClick={handleGoogle}
      >
        <GoogleIcon />
        Continue with Google
      </button>

      {message && (
        <p
          className={`auth-message${isSuccess ? ' auth-message--success' : ''}`}
          role={isSuccess ? 'status' : 'alert'}
        >
          {message}
        </p>
      )}

      {onBack && (
        <div className="auth-footer">
          <p>Already have an account?</p>

          <button
            type="button"
            className="auth-secondary"
            onClick={onBack}
          >
            Back to Login
          </button>
        </div>
      )}
    </div>
  )
}

export default Register