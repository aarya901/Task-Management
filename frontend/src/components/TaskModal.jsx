import { useState, useEffect } from 'react'
import styles from './TaskModal.module.css'

const DEFAULT_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
  tags: [],
}

export default function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const isEditing = !!task

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        due_date: task.due_date ? task.due_date.split('T')[0] : '',
        tags: task.tags || [],
      })
    }
  }, [task])

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Title is required'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await onSave({
        ...form,
        due_date: form.due_date || null,
      })
      onClose()
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Something went wrong' })
    } finally {
      setLoading(false)
    }
  }

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !form.tags.includes(tag)) {
      setForm(f => ({ ...f, tags: [...f.tags, tag] }))
    }
    setTagInput('')
  }

  const removeTag = (tag) => {
    setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))
  }

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTag() }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={isEditing ? 'Edit task' : 'Create task'}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isEditing ? '✏️ Edit Task' : '＋ New Task'}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} id="modal-close-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.submit && (
              <div className={styles.alertError}>{errors.submit}</div>
            )}

            {/* Title */}
            <div className="input-group">
              <label className="input-label" htmlFor="task-title">Title *</label>
              <input
                id="task-title"
                className={`input ${errors.title ? 'input-error' : ''}`}
                placeholder="What needs to be done?"
                value={form.title}
                onChange={e => { setForm(f => ({ ...f, title: e.target.value })); setErrors(er => ({ ...er, title: '' })) }}
                autoFocus
              />
              {errors.title && <span className="error-msg">{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="input-group">
              <label className="input-label" htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                className="input"
                placeholder="Add details, notes, or context..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>

            {/* Status & Priority row */}
            <div className={styles.row2}>
              <div className="input-group">
                <label className="input-label" htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  className="input"
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  className="input"
                  value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="low">🔵 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                  <option value="critical">⚫ Critical</option>
                </select>
              </div>
            </div>

            {/* Due date */}
            <div className="input-group">
              <label className="input-label" htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                className="input"
                type="date"
                value={form.due_date}
                onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
              />
            </div>

            {/* Tags */}
            <div className="input-group">
              <label className="input-label" htmlFor="task-tags">Tags</label>
              <div className={styles.tagInputWrapper}>
                <input
                  id="task-tags"
                  className={`input ${styles.tagInput}`}
                  placeholder="Type a tag and press Enter..."
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={addTag}
                  id="add-tag-btn"
                >
                  Add
                </button>
              </div>
              {form.tags.length > 0 && (
                <div className={styles.tagList}>
                  {form.tags.map(tag => (
                    <span key={tag} className="tag">
                      {tag}
                      <button
                        type="button"
                        className="tag-remove"
                        onClick={() => removeTag(tag)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} id="cancel-modal-btn">
              Cancel
            </button>
            <button type="submit" className="btn btn-green" disabled={loading} id="save-task-btn">
              {loading ? (
                <><span className="spinner" /> Saving…</>
              ) : (
                isEditing ? 'Save Changes' : 'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
