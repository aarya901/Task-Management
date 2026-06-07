import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTask } from '../context/TaskContext'
import StatsWidget from '../components/StatsWidget'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import { useState } from 'react'
import { useToast } from '../context/ToastContext'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { user } = useAuth()
  const { tasks, stats, loading, createTask, updateTask, updateTaskStatus, deleteTask, fetchStats } = useTask()
  const { addToast } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  useEffect(() => { fetchStats() }, [])

  const recentTasks = tasks.slice(0, 6)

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

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="app-layout">
      <div className="page-content">
        <div className="container">
          {/* Header */}
          <div className={styles.pageHeader}>
            <div>
              <p className={styles.greeting}>{greeting},</p>
              <h1 className={styles.pageTitle}>
                {user?.username}
                <span className={styles.wave}>👋</span>
              </h1>
              <p className={styles.pageSub}>
                Here's what's on your plate today.
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => { setEditingTask(null); setModalOpen(true) }}
              id="dashboard-add-task"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Task
            </button>
          </div>

          {/* Stats */}
          <section className={styles.section}>
            <p className="section-title">Overview</p>
            <StatsWidget stats={stats} />
          </section>

          {/* Recent tasks */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <p className="section-title" style={{marginBottom:0}}>Recent Tasks</p>
              <Link to="/tasks" className={styles.viewAll} id="view-all-tasks">
                View all →
              </Link>
            </div>

            {loading ? (
              <div className={styles.taskGrid}>
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={`skeleton ${styles.skeletonCard}`} />
                ))}
              </div>
            ) : recentTasks.length === 0 ? (
              <div className={`card ${styles.emptyState}`}>
                <div className="empty-icon">📋</div>
                <h3>No tasks yet</h3>
                <p>Create your first task to get started!</p>
                <button
                  className="btn btn-green"
                  onClick={() => { setEditingTask(null); setModalOpen(true) }}
                  id="empty-create-task"
                >
                  Create a task
                </button>
              </div>
            ) : (
              <div className={styles.taskGrid}>
                {recentTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </section>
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
