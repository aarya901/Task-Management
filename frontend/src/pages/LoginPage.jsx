import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import styles from './AuthPage.module.css'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await authAPI.login(form)
      login(data.token, data.user)
      addToast(`Welcome back, ${data.user.username}! 👋`, 'success')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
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
          Organize your work,<br />
          <span className={styles.heroAccent}>achieve more.</span>
        </h1>
        <p className={styles.heroSub}>
          A clean, fast task management tool built for teams and individuals who mean business.
        </p>
        <div className={styles.heroFeatures}>
          {['Real-time updates', 'Priority tracking', 'Kanban & list views', 'Team collaboration'].map(f => (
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
            <h2>Sign in</h2>
            <p>Welcome back! Enter your credentials.</p>
          </div>

          {error && (
            <div className={styles.errorAlert}>{error}</div>
          )}

          <form className={styles.authForm} onSubmit={handleSubmit} id="login-form">
            <div className="input-group">
              <label className="input-label" htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                autoComplete="email"
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-lg ${styles.submitBtn}`}
              disabled={loading}
              id="login-submit-btn"
            >
              {loading ? <><span className="spinner" /> Signing in…</> : 'Sign in →'}
            </button>
          </form>

          <div className={styles.authFooter}>
            Don't have an account?{' '}
            <Link to="/register" className={styles.authLink} id="go-to-register">
              Create one free
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
