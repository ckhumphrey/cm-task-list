import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTasks, createTask, updateTask, deleteTask, seedTasks } from '../api/tasks'
import TaskCard from '../components/TaskCard'
import AddTaskForm from '../components/AddTaskForm'
import Toast from '../components/Toast'
import useToast from '../hooks/useToast'

const FILTERS = ['all', 'active', 'completed']

export default function TasksPage() {
  const { token, username, logout } = useAuth()
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const scrollRef = useRef(null)
  const { toasts, addToast, dismissToast } = useToast()

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [filter])

  const fetchTasks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const data = await getTasks(token, filter, 'createdAt', sortOrder)
      setTasks(data)
    } catch (err) {
      if (err.message?.includes('401') || err.message?.toLowerCase().includes('unauthorized')) {
        logout()
        return
      }
      addToast('Failed to load tasks.', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, filter, sortOrder, logout, addToast])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  async function handleSeed() {
    setSeeding(true)
    try {
      await seedTasks(token)
      setFilter('all')
      await fetchTasks()
    } catch {
      addToast('Failed to load sample data.', 'error')
    } finally {
      setSeeding(false)
    }
  }

  async function handleAdd(data) {
    try {
      await createTask(token, data)
      await fetchTasks()
      if (filter !== 'all' && filter !== 'active') setFilter('all')
      setShowAddForm(false)
      addToast('Task created.', 'success')
    } catch {
      addToast('Failed to create task.', 'error')
      throw new Error('Failed to create task.')
    }
  }

  async function handleToggle(task) {
    try {
      await updateTask(token, task.id, {
        title: task.title,
        description: task.description,
        completed: !task.completed,
      })
      await fetchTasks(true)
    } catch {
      addToast('Failed to update task.', 'error')
    }
  }

  async function handleUpdate(id, data) {
    try {
      await updateTask(token, id, data)
      await fetchTasks(true)
      addToast('Task updated.', 'success')
    } catch {
      addToast('Failed to update task.', 'error')
      throw new Error('Failed to update task.')
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(token, id)
      setTasks(prev => prev.filter(t => t.id !== id))
      addToast('Task deleted.', 'success')
    } catch {
      addToast('Failed to delete task.', 'error')
    }
  }

  function toggleSortOrder() {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')
  }

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>Tasks</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13 }}>
          <span style={{ color: 'var(--text-muted)' }}>{username}</span>
          <button className="btn btn-light" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>

      <div className="controls-bar">
        <div className="filter-bar">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`filter-btn${filter === f ? ' active' : ''}`}
              onClick={() => {
                setFilter(f)
                if (f === 'completed') setShowAddForm(false)
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <button className="btn btn-light sort-btn" onClick={toggleSortOrder} title="Toggle sort order">
          {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
          <span>{sortOrder === 'desc' ? '↓' : '↑'}</span>
        </button>
      </div>

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="task-scroll-area" ref={scrollRef}>
        {filter !== 'completed' && (
          <div style={{ marginBottom: '12px' }}>
            {showAddForm ? (
              <AddTaskForm onAdd={handleAdd} onCancel={() => setShowAddForm(false)} />
            ) : (
              <div className="add-task-btn-row">
                <button className="btn btn-light add-task-btn" onClick={() => setShowAddForm(true)}>
                  + Add New Task
                </button>
                <button className="btn btn-light seed-btn" onClick={handleSeed} disabled={seeding}>
                  {seeding ? 'Loading…' : 'Load Sample Data'}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="task-list">
          {loading ? (
            <p className="task-loading">Loading…</p>
          ) : tasks.length === 0 ? (
            <p className="task-empty">
              {filter === 'all' ? 'No tasks yet. Add one above.' : `No ${filter} tasks.`}
            </p>
          ) : (
            tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}