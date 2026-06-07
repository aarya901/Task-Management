import styles from './TaskCard.module.css'

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

const PRIORITY_DOTS = {
  low: '#60a5fa',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#0d1b2a',
}

function formatDate(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'done') return false
  return new Date(dateStr) < new Date()
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, compact = false }) {
  const overdue = isOverdue(task.due_date, task.status)

  const handleStatusCycle = () => {
    const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' }
    onStatusChange(task.id, cycle[task.status])
  }

  return (
    <div className={`${styles.card} ${compact ? styles.compact : ''} card card-hover`}>
      {/* Priority indicator */}
      <div
        className={styles.priorityBar}
        style={{ background: PRIORITY_DOTS[task.priority] }}
      />

      <div className={styles.cardContent}>
        {/* Header row */}
        <div className={styles.cardHeader}>
          <button
            className={`${styles.statusToggle} ${styles[`status_${task.status}`]}`}
            onClick={handleStatusCycle}
            title={`Status: ${STATUS_LABELS[task.status]} — click to advance`}
            id={`status-${task.id}`}
          >
            {task.status === 'done' ? '✓' : task.status === 'in_progress' ? '◐' : '○'}
          </button>

          <div className={styles.cardActions}>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              onClick={() => onEdit(task)}
              title="Edit task"
              id={`edit-task-${task.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button
              className={`btn btn-ghost btn-icon btn-sm ${styles.deleteBtn}`}
              onClick={() => onDelete(task.id)}
              title="Delete task"
              id={`delete-task-${task.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className={`${styles.taskTitle} ${task.status === 'done' ? styles.taskDone : ''}`}>
          {task.title}
        </h3>

        {/* Description */}
        {task.description && !compact && (
          <p className={styles.taskDesc}>{task.description}</p>
        )}

        {/* Footer */}
        <div className={styles.cardFooter}>
          <div className={styles.badges}>
            <span className={`badge priority-${task.priority}`}>
              <span
                className={styles.priorityDot}
                style={{ background: PRIORITY_DOTS[task.priority] }}
              />
              {PRIORITY_LABELS[task.priority]}
            </span>
            <span className={`badge status-${task.status}`}>
              {STATUS_LABELS[task.status]}
            </span>
          </div>

          <div className={styles.meta}>
            {task.due_date && (
              <span className={`${styles.dueDate} ${overdue ? styles.overdue : ''}`}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
                {overdue ? 'Overdue · ' : ''}{formatDate(task.due_date)}
              </span>
            )}
          </div>
        </div>

        {/* Tags */}
        {task.tags?.length > 0 && (
          <div className={styles.tags}>
            {task.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
