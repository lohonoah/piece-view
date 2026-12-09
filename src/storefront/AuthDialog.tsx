import { useEffect, useState } from 'react'
import { Eye, EyeOff, RefreshCcw, ShieldCheck, Truck, X } from 'lucide-react'
import { BrandMark } from '../BrandMark'

export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset'

type AuthDialogProps = {
  close: () => void
  submit: (event: React.FormEvent) => void
  email: string
  setEmail: (value: string) => void
  password: string
  setPassword: (value: string) => void
  name: string
  setName: (value: string) => void
  confirmPassword: string
  setConfirmPassword: (value: string) => void
  error: string
  mode: AuthMode
  setMode: (mode: AuthMode) => void
  loading: boolean
}

const copy: Record<AuthMode, { title: string; lead: string; cta: string; busy: string }> = {
  login: {
    title: 'Welcome back',
    lead: 'Sign in to reach your bag, wishlist and order history.',
    cta: 'Sign in',
    busy: 'Signing in…',
  },
  signup: {
    title: 'Create your account',
    lead: 'Keep your bag and wishlist in one place, and track every order.',
    cta: 'Create account',
    busy: 'Creating account…',
  },
  forgot: {
    title: 'Reset your password',
    lead: 'We will email you a secure link to choose a new password.',
    cta: 'Send reset link',
    busy: 'Sending…',
  },
  reset: {
    title: 'Choose a new password',
    lead: 'Enter a new password and confirm it below.',
    cta: 'Update password',
    busy: 'Updating…',
  },
}

export function AuthDialog({
  close,
  submit,
  email,
  setEmail,
  password,
  setPassword,
  name,
  setName,
  confirmPassword,
  setConfirmPassword,
  error,
  mode,
  setMode,
  loading,
}: AuthDialogProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const text = copy[mode]
  const signup = mode === 'signup'
  const reset = mode === 'reset'

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div className="sf-auth-backdrop" role="presentation" onMouseDown={close}>
      <section
        className="sf-auth"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={event => event.stopPropagation()}
      >
        <aside className="sf-auth__aside">
          <div className="sf-auth__aside-brand">
            <BrandMark />
            <strong>Piece View</strong>
          </div>
          <p className="sf-auth__aside-line">
            Hair,
            <br />
            <em>considered.</em>
          </p>
          <ul className="sf-auth__aside-list">
            <li>
              <Truck size={14} /> Lagos dispatch in 24–48 hours
            </li>
            <li>
              <RefreshCcw size={14} /> 7-day returns on unworn pieces
            </li>
            <li>
              <ShieldCheck size={14} /> Card, transfer or pay on delivery
            </li>
          </ul>
        </aside>

        <div className="sf-auth__panel">
          <button type="button" className="sf-auth__close" onClick={close} aria-label="Close dialog">
            <X size={17} />
          </button>

          <div className="sf-auth__brand">
            <BrandMark />
            <strong>Piece View</strong>
          </div>

        <div className="sf-auth__head">
          <h2 id="auth-title">{text.title}</h2>
          <p>{text.lead}</p>
        </div>

        <form onSubmit={submit} noValidate>
          {mode !== 'reset' && (
            <label className="field">
              Email address
              <input
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
              />
            </label>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <label className="field">
              Password
              <div className="sf-auth__pw">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="8+ characters"
                  autoComplete={signup ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="sf-auth__eye"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(value => !value)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {signup && (
                <span className="sf-auth__hint" aria-live="polite">
                  {password.length >= 8 ? 'Minimum length met.' : 'Use at least 8 characters.'}
                </span>
              )}
            </label>
          )}

          {signup && (
            <>
              <label className="field">
                Full name
                <input
                  value={name}
                  onChange={event => setName(event.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </label>
              <label className="field">
                Confirm password
                <div className="sf-auth__pw">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={event => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="sf-auth__eye"
                    aria-pressed={showConfirm}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    title={showConfirm ? 'Hide password' : 'Show password'}
                    onClick={() => setShowConfirm(value => !value)}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPassword && (
                  <span className="sf-auth__hint" aria-live="polite">
                    {password === confirmPassword
                      ? 'Passwords match.'
                      : 'Passwords do not match yet.'}
                  </span>
                )}
              </label>
            </>
          )}

          {reset && (
            <>
              <label className="field">
                New password
                <div className="sf-auth__pw">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="8+ characters"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="sf-auth__eye"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(value => !value)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <span className="sf-auth__hint" aria-live="polite">
                  {password.length >= 8 ? 'Minimum length met.' : 'Use at least 8 characters.'}
                </span>
              </label>
              <label className="field">
                Confirm new password
                <div className="sf-auth__pw">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={event => setConfirmPassword(event.target.value)}
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="sf-auth__eye"
                    aria-pressed={showConfirm}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    title={showConfirm ? 'Hide password' : 'Show password'}
                    onClick={() => setShowConfirm(value => !value)}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPassword && (
                  <span className="sf-auth__hint" aria-live="polite">
                    {password === confirmPassword
                      ? 'Passwords match.'
                      : 'Passwords do not match yet.'}
                  </span>
                )}
              </label>
            </>
          )}

          {mode === 'login' && (
            <button type="button" className="sf-auth__forgot" onClick={() => setMode('forgot')}>
              Forgot your password?
            </button>
          )}

          {error && (
            <p className="sf-auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--block" disabled={loading}>
            {loading ? text.busy : text.cta}
          </button>
        </form>

        {(mode === 'login' || mode === 'signup') && (
          <p className="sf-auth__switch">
            {signup ? 'Already have an account? ' : 'New to Piece View? '}
            <button type="button" onClick={() => setMode(signup ? 'login' : 'signup')}>
              {signup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        )}

        {mode === 'forgot' && (
          <p className="sf-auth__switch">
            <button type="button" onClick={() => setMode('login')}>
              Back to sign in
            </button>
          </p>
        )}
        </div>
      </section>
    </div>
  )
}
