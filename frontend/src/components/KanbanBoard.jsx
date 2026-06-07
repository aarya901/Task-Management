import TaskCard from './TaskCard'
import styles from './KanbanBoard.module.css'

const COLUMNS = [
  { id: 'todo',        label: 'To Do',       color: '#7a909d' },
  { id: 'in_progress', label: 'In Progress',  color: '#2563eb' },
  { id: 'done',        label: 'Done',         color: '#16a34a' },
]

export default function KanbanBoard({ tasks, onEdit, onDelete, onStatusChange }) {
  const getColumn = (status) => tasks.filter(t => t.status === status)

  return (
    <div className="kanban-board">
      {COLUMNS.map(col => {
        const colTasks = getColumn(col.id)
        return (
          <div key={col.id} className="kanban-col" id={`kanban-col-${col.id}`}>
            <div className="kanban-col-header">
              <div className={styles.colTitle}>
                <span className={styles.colDot} style={{ background: col.color }} />
                <span className="kanban-col-title">{col.label}</span>
              </div>
              <span className={`badge ${col.id === 'done' ? 'badge-green' : col.id === 'in_progress' ? 'badge-blue' : 'badge-gray'}`}>
                {colTasks.length}
              </span>
            </div>

            <div className="kanban-cards">
              {colTasks.length === 0 ? (
                <div className={styles.emptyCol}>
                  <span>{col.id === 'todo' ? '📋' : col.id === 'in_progress' ? '⚡' : '🎉'}</span>
                  <p>No tasks here</p>
                </div>
              ) : (
                colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    compact
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
