import { useState } from 'react'
import { useTask } from '../context/TaskContext'
import { useToast } from '../context/ToastContext'
import Navbar from '../components/Navbar'
import FilterBar from '../components/FilterBar'
import TaskCard from '../components/TaskCard'
import KanbanBoard from '../components/KanbanBoard'
import TaskModal from '../components/TaskModal'
import styles from './TasksPage.module.css'

export default function TasksPage() {
  const { tasks, loading, createTask, updateTask, updateTaskStatus, deleteTask } = useTask()
  const { addToast } = useToast()
  const [view, setView] = useState('list') // 'list' | 'kanban'
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const handleCreate = async (data) => {
    await createTask(data)
    addToast('Task created!', 'success')
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const handleUpdate = async (data) => {
    await updateTask(editingTask.id, data)
    setEditingTask(null)
    addToast('Task updated!', 'success')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    await deleteTask(id)
    addToast('Task deleted', 'info')
  }

  const handleStatusChange = async (id, status) => {
    await updateTaskStatus(id, status)
  }

  return (
    <div className="app-layout">
      <Navbar />
      <div className="page-content">
        <div className="container">
          {/* Header */}
          <div className={styles.pageHeader}>
            <div>
              <h1 className={styles.pageTitle}>My Tasks</h1>
              <p className={styles.pageSub}>
                {loading ? '…' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`}
              </p>
            </div>

            {/* View toggle */}
            <div className={styles.viewToggle}>
              <button
                id="view-list-btn"
                className={`${styles.viewBtn} ${view === 'list' ? styles.viewBtnActive : ''}`}
                onClick={() => setView('list')}
                title="List view"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6"/>
                  <line x1="8" y1="12" x2="21" y2="12"/>
                  <line x1="8" y1="18" x2="21" y2="18"/>
                  <line x1="3" y1="6" x2="3.01" y2="6"/>
                  <line x1="3" y1="12" x2="3.01" y2="12"/>
                  <line x1="3" y1="18" x2="3.01" y2="18"/>
                </svg>
                List
              </button>
              <button
                id="view-kanban-btn"
                className={`${styles.viewBtn} ${view === 'kanban' ? styles.viewBtnActive : ''}`}
                onClick={() => setView('kanban')}
                title="Kanban view"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="5" height="18" rx="1"/>
                  <rect x="10" y="3" width="5" height="12" rx="1"/>
                  <rect x="17" y="3" width="5" height="8" rx="1"/>
                </svg>
                Kanban
              </button>
            </div>
          </div>

          {/* Filter bar */}
          <div className={styles.filterSection}>
            <FilterBar onAddTask={() => { setEditingTask(null); setModalOpen(true) }} />
          </div>

          {/* Content */}
          {loading ? (
            <div className={styles.listGrid}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className={`skeleton ${styles.skeletonCard}`} />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className={`card ${styles.emptyState}`}>
              <div className="empty-icon">🔍</div>
              <h3>No tasks found</h3>
              <p>Try adjusting your filters, or create a new task.</p>
              <button
                className="btn btn-green"
                onClick={() => { setEditingTask(null); setModalOpen(true) }}
                id="empty-tasks-create-btn"
              >
                Create task
              </button>
            </div>
          ) : view === 'list' ? (
            <div className={styles.listGrid}>
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          ) : (
            <KanbanBoard
              tasks={tasks}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </div>

      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={() => { setModalOpen(false); setEditingTask(null) }}
          onSave={editingTask ? handleUpdate : handleCreate}
        />
      )}
    </div>
  )
}
