import { useState } from 'react'

export default function TaskCard({ task, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!title.trim()) return
    setSaving(true)
    try {
      await onUpdate(task.id, { title: title.trim(), description: description.trim(), completed: task.completed })
      setEditing(false)
    } catch {
      // stay in edit mode — parent has already shown the error toast
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setTitle(task.title)
    setDescription(task.description || '')
    setEditing(false)
  }

  const date = new Date(task.createdAt).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <div className={`task-card${task.completed ? ' completed' : ''}`}>
      {/* Checkbox */}
      {!editing && (
        <button
          className={`task-checkbox${task.completed ? ' checked' : ''}`}
          onClick={() => onToggle(task)}
          title={task.completed ? 'Mark incomplete' : 'Mark complete'}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.completed && (
            <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
              <path d="M1 4l3 3 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      )}

      {editing ? (
        <div className="task-edit-form">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Task title"
            autoFocus
          />
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
          />
          <div className="task-edit-actions">
            <button className="btn btn-primary" style={{ width: 'auto', padding: '6px 14px' }} onClick={handleSave} disabled={saving || !title.trim()}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button className="btn btn-light" onClick={handleCancel}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="task-body">
          <div className="task-title">{task.title}</div>
          {task.description && <div className="task-description">{task.description}</div>}
          <div className="task-date">{date}</div>
        </div>
      )}

      {!editing && (
        <div className="task-actions">
          {!task.completed && (
            <button className="btn btn-light" onClick={() => setEditing(true)} title="Edit" aria-label="Edit task">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
          )}
          <button className="btn btn-danger" onClick={() => onDelete(task.id)} title="Delete" aria-label="Delete task">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}