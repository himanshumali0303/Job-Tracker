import { useState } from 'react'
import { getErrorMessage } from '../utils/errors'
import { STATUS_OPTIONS, todayISO } from '../utils/format'

function buildInitialForm(job) {
  if (job) {
    return {
      company_name: job.company_name || '',
      job_role: job.job_role || '',
      location: job.location || '',
      applied_date: job.applied_date || todayISO(),
      status: job.status || 'applied',
      description: job.description || '',
    }
  }

  return {
    company_name: '',
    job_role: '',
    location: '',
    applied_date: todayISO(),
    status: 'applied',
    description: '',
  }
}

export default function JobForm({ job, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(() => buildInitialForm(job))
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const payload = {
      company_name: form.company_name.trim(),
      job_role: form.job_role.trim(),
      location: form.location.trim(),
      applied_date: form.applied_date,
      status: form.status,
      description: form.description.trim(),
    }

    if (!payload.company_name || !payload.job_role || !payload.location) {
      setError('Company name, job role, and location are required.')
      return
    }

    if (!payload.applied_date) {
      setError('Applied date is required.')
      return
    }

    if (payload.applied_date > todayISO()) {
      setError('Applied date cannot be in the future.')
      return
    }

    try {
      await onSubmit(payload)
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'Could not save the application.'),
      )
    }
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-form-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="job-form-title">
              {job ? 'Edit application' : 'Add application'}
            </h2>
            <p className="muted">
              {job
                ? 'Update the details of this application.'
                : 'Keep track of a new job you applied for.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close form"
          >
            ×
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="job-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label className="field">
              <span>Company name *</span>
              <input
                className="input"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="e.g. Acme Corp"
                required
              />
            </label>

            <label className="field">
              <span>Job role *</span>
              <input
                className="input"
                name="job_role"
                value={form.job_role}
                onChange={handleChange}
                placeholder="e.g. Frontend Developer"
                required
              />
            </label>

            <label className="field">
              <span>Location *</span>
              <input
                className="input"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Remote"
                required
              />
            </label>

            <label className="field">
              <span>Applied date *</span>
              <input
                className="input"
                type="date"
                name="applied_date"
                max={todayISO()}
                value={form.applied_date}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span>Status</span>
              <select
                className="input select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field field-full">
              <span>Description (optional)</span>
              <textarea
                className="input textarea"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Notes, interview rounds, contacts..."
              />
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : job
                  ? 'Save changes'
                  : 'Add application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
