import { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { tasksAPI } from '../api/tasks'
import { useAuth } from './AuthContext'

const TaskContext = createContext(null)

function taskReducer(state, action) {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.payload, loading: false }
    case 'SET_STATS':
      return { ...state, stats: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] }
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t)
      }
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) }
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.payload } }
    default:
      return state
  }
}

const initialState = {
  tasks: [],
  stats: { total: 0, todo: 0, inProgress: 0, done: 0, overdue: 0, critical: 0 },
  loading: true,
  filter: { status: 'all', priority: 'all', search: '', sortBy: 'created_at', order: 'desc' },
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState)
  const { isAuthenticated } = useAuth()

  const fetchTasks = useCallback(async (filterOverride) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const params = filterOverride || state.filter
      const { data } = await tasksAPI.getAll(params)
      dispatch({ type: 'SET_TASKS', payload: data.tasks })
    } catch (err) {
      console.error('Fetch tasks error:', err)
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [state.filter])

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await tasksAPI.getStats()
      dispatch({ type: 'SET_STATS', payload: data.stats })
    } catch (err) {
      console.error('Fetch stats error:', err)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    const params = state.filter
    dispatch({ type: 'SET_LOADING', payload: true })
    tasksAPI.getAll(params)
      .then(({ data }) => dispatch({ type: 'SET_TASKS', payload: data.tasks }))
      .catch(() => dispatch({ type: 'SET_LOADING', payload: false }))
    tasksAPI.getStats()
      .then(({ data }) => dispatch({ type: 'SET_STATS', payload: data.stats }))
      .catch(() => {})
  }, [isAuthenticated, state.filter])

  // Socket.io real-time connection
  useEffect(() => {
    if (!isAuthenticated) return

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      transports: ['websocket', 'polling'],
    })

    socket.on('task:created', ({ task }) => {
      dispatch({ type: 'ADD_TASK', payload: task })
      fetchStats()
    })

    socket.on('task:updated', ({ task }) => {
      dispatch({ type: 'UPDATE_TASK', payload: task })
      fetchStats()
    })

    socket.on('task:deleted', ({ taskId }) => {
      dispatch({ type: 'DELETE_TASK', payload: taskId })
      fetchStats()
    })

    return () => socket.disconnect()
  }, [isAuthenticated])

  const createTask = async (taskData) => {
    const { data } = await tasksAPI.create(taskData)
    return data.task
  }

  const updateTask = async (id, taskData) => {
    const { data } = await tasksAPI.update(id, taskData)
    return data.task
  }

  const updateTaskStatus = async (id, status) => {
    const { data } = await tasksAPI.updateStatus(id, status)
    return data.task
  }

  const deleteTask = async (id) => {
    await tasksAPI.delete(id)
  }

  const setFilter = (filterUpdate) => {
    dispatch({ type: 'SET_FILTER', payload: filterUpdate })
  }

  return (
    <TaskContext.Provider value={{
      ...state,
      fetchTasks,
      fetchStats,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      setFilter,
    }}>
      {children}
    </TaskContext.Provider>
  )
}

export const useTask = () => {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTask must be used inside TaskProvider')
  return ctx
}
