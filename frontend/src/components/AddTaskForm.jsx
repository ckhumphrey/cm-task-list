import { useState } from 'react'

export default function AddTaskForm({ onAdd, onCancel }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    setError('')
    setSaving(true)
    try {
      await onAdd({ title: title.trim(), description: description.trim(), completed: false })
      setTitle('')
      setDescription('')
    } catch {
      // stay open — parent has already shown the error toast
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="add-task-form">
      <h2>New task</h2>
      <form onSubmit={handleSubmit}>
        <div className="task-edit-form">
          <input
            type="text"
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
          {error && <p className="error-msg">{error}</p>}
          <div className="task-edit-actions">
            <button className="btn btn-primary" type="submit" disabled={saving || !title.trim()} style={{ width: 'auto', padding: '6px 14px' }}>
              {saving ? 'Adding…' : 'Add task'}
            </button>
            {onCancel && (
              <button className="btn btn-light" type="button" onClick={onCancel}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}