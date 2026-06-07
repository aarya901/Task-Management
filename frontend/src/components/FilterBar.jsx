import { useTask } from '../context/TaskContext'
import styles from './FilterBar.module.css'

export default function FilterBar({ onAddTask }) {
  const { filter, setFilter } = useTask()

  return (
    <div className={`card ${styles.filterBar}`}>
      {/* Search */}
      <div className={styles.searchWrapper}>
        <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          id="task-search"
          className={`input ${styles.searchInput}`}
          placeholder="Search tasks..."
          value={filter.search}
          onChange={e => setFilter({ search: e.target.value })}
        />
        {filter.search && (
          <button
            className={styles.clearSearch}
            onClick={() => setFilter({ search: '' })}
            title="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <select
          id="filter-status"
          className={`input ${styles.filterSelect}`}
          value={filter.status}
          onChange={e => setFilter({ status: e.target.value })}
        >
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          id="filter-priority"
          className={`input ${styles.filterSelect}`}
          value={filter.priority}
          onChange={e => setFilter({ priority: e.target.value })}
        >
          <option value="all">All Priority</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          id="filter-sort"
          className={`input ${styles.filterSelect}`}
          value={`${filter.sortBy}:${filter.order}`}
          onChange={e => {
            const [sortBy, order] = e.target.value.split(':')
            setFilter({ sortBy, order })
          }}
        >
          <option value="created_at:desc">Newest First</option>
          <option value="created_at:asc">Oldest First</option>
          <option value="due_date:asc">Due Date ↑</option>
          <option value="priority:desc">Priority ↓</option>
          <option value="title:asc">Title A–Z</option>
        </select>
      </div>

      <button
        id="add-task-btn"
        className="btn btn-primary"
        onClick={onAddTask}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Task
      </button>
    </div>
  )
}
