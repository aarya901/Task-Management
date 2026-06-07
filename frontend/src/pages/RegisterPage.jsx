import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import styles from './AuthPage.module.css'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const validate = () => {
    const errs = {}
    if (form.username.length < 3) errs.username = 'At least 3 characters'
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email'
    if (form.password.length < 6) errs.password = 'At least 6 characters'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setErrors({})
    setLoading(true)

    try {
      const { data } = await authAPI.register(form)
      login(data.token, data.user)
      addToast(`Account created! Welcome, ${data.user.username}! 🎉`, 'success')
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed.'
      setErrors({ submit: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.authPage}>
      <div className={styles.authLeft}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>✓</div>
          <span className={styles.brandName}>Task<span>Flow</span></span>
        </div>
        <h1 className={styles.heroTitle}>
          Your tasks,<br />
          <span className={styles.heroAccent}>your way.</span>
        </h1>
        <p className={styles.heroSub}>
          Join thousands of users who manage their work smarter with TaskFlow. It's free to start.
        </p>
        <div className={styles.heroFeatures}>
          {['Free forever', 'No credit card needed', 'Instant setup', 'Real-time sync'].map(f => (
            <div key={f} className={styles.feature}>
              <span className={styles.featureDot} />
              {f}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.authRight}>
        <div className={styles.authCard}>
          <div className={styles.authCardHeader}>
            <h2>Create account</h2>
            <p>Get started in seconds. No card required.</p>
          </div>

          {errors.submit && (
            <div className={styles.errorAlert}>{errors.submit}</div>
          )}

          <form className={styles.authForm} onSubmit={handleSubmit} id="register-form">
            <div className="input-group">
              <label className="input-label" htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                className={`input ${errors.username ? 'input-error' : ''}`}
                placeholder="johndoe"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoComplete="username"
              />
              {errors.username && <span className="error-msg">{errors.username}</span>}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                autoComplete="email"
              />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                autoComplete="new-password"
              />
              {errors.password && <span className="error-msg">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className={`btn btn-green btn-lg ${styles.submitBtn}`}
              disabled={loading}
              id="register-submit-btn"
            >
              {loading ? <><span className="spinner" /> Creating account…</> : 'Create account →'}
            </button>
          </form>

          <div className={styles.authFooter}>
            Already have an account?{' '}
            <Link to="/login" className={styles.authLink} id="go-to-login">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
