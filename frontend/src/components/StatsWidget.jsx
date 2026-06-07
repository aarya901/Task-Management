import { useState, useEffect } from 'react'
import styles from './StatsWidget.module.css'

function AnimatedCount({ value }) {
  const [displayed, setDisplayed] = useState(0)

  useEffect(() => {
    if (value === 0) { setDisplayed(0); return }
    const start = 0
    const duration = 800
    const startTime = performance.now()

    const animate = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setDisplayed(Math.round(start + (value - start) * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)
  }, [value])

  return <span>{displayed}</span>
}

const STATS_CONFIG = [
  {
    key: 'total',
    label: 'Total Tasks',
    icon: '📋',
    color: '#0d1b2a',
    bg: '#e8ede9',
    desc: 'All your tasks',
  },
  {
    key: 'inProgress',
    label: 'In Progress',
    icon: '⚡',
    color: '#2563eb',
    bg: '#dbeafe',
    desc: 'Currently active',
  },
  {
    key: 'done',
    label: 'Completed',
    icon: '✓',
    color: '#16a34a',
    bg: '#dcfce7',
    desc: 'Tasks finished',
  },
  {
    key: 'overdue',
    label: 'Overdue',
    icon: '⚠',
    color: '#dc2626',
    bg: '#fee2e2',
    desc: 'Past due date',
  },
]

export default function StatsWidget({ stats }) {
  const completionRate = stats.total > 0
    ? Math.round((stats.done / stats.total) * 100)
    : 0

  return (
    <div className={styles.statsGrid}>
      {STATS_CONFIG.map(cfg => (
        <div
          key={cfg.key}
          className={`card ${styles.statCard}`}
          id={`stat-${cfg.key}`}
        >
          <div className={styles.statIcon} style={{ background: cfg.bg, color: cfg.color }}>
            {cfg.icon}
          </div>
          <div className={styles.statBody}>
            <div className={styles.statValue} style={{ color: cfg.color }}>
              <AnimatedCount value={stats[cfg.key] ?? 0} />
            </div>
            <div className={styles.statLabel}>{cfg.label}</div>
            <div className={styles.statDesc}>{cfg.desc}</div>
          </div>
        </div>
      ))}

      {/* Completion rate bar */}
      <div className={`card ${styles.completionCard}`} id="stat-completion">
        <div className={styles.completionHeader}>
          <span className={styles.completionTitle}>Completion Rate</span>
          <span className={styles.completionPct}>{completionRate}%</span>
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressBar}
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className={styles.completionMeta}>
          <span>{stats.done} of {stats.total} tasks done</span>
          {stats.critical > 0 && (
            <span className={styles.criticalAlert}>
              ⚫ {stats.critical} critical
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
