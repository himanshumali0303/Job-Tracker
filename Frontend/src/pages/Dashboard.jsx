import { useEffect, useMemo, useState } from 'react'
import FilterBar from '../components/FilterBar'
import JobCard from '../components/JobCard'
import JobForm from '../components/JobForm'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import { createJob, deleteJob, fetchJobs, updateJob } from '../api/jobs'
import { getErrorMessage } from '../utils/errors'

const EMPTY_STATS = {
  total: 0,
  applied: 0,
  interview: 0,
  selected: 0,
  rejected: 0,
}

function normalizeJobs(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

export default function Dashboard() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadJobs() {
      setLoading(true)
      try {
        const data = await fetchJobs()
        if (active) setJobs(normalizeJobs(data))
      } catch (requestError) {
        if (active) {
          setError(
            getErrorMessage(
              requestError,
              'Could not load your applications. Please try again.',
            ),
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadJobs()

    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(
    () =>
      jobs.reduce(
        (counts, job) => {
          counts.total += 1
          if (counts[job.status] !== undefined) {
            counts[job.status] += 1
          }
          return counts
        },
        { ...EMPTY_STATS },
      ),
    [jobs],
  )

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase()

    return jobs.filter((job) => {
      const matchesStatus = status === 'all' || job.status === status
      const matchesSearch =
        !term ||
        job.company_name.toLowerCase().includes(term) ||
        job.job_role.toLowerCase().includes(term)
      return matchesStatus && matchesSearch
    })
  }, [jobs, status, search])

  function openCreateForm() {
    setEditingJob(null)
    setFormOpen(true)
  }

  function openEditForm(job) {
    setEditingJob(job)
    setFormOpen(true)
  }

  function closeForm() {
    if (saving) return
    setFormOpen(false)
    setEditingJob(null)
  }

  async function refreshJobs() {
    const data = await fetchJobs()
    setJobs(normalizeJobs(data))
  }

  async function handleSave(payload) {
    setSaving(true)
    setError('')

    try {
      if (editingJob) {
        await updateJob(editingJob.id, payload)
      } else {
        await createJob(payload)
      }
      await refreshJobs()
      setFormOpen(false)
      setEditingJob(null)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(job) {
    const confirmed = window.confirm(
      `Delete your application for "${job.job_role}" at "${job.company_name}"? This cannot be undone.`,
    )
    if (!confirmed) return

    setDeletingId(job.id)
    setError('')

    try {
      await deleteJob(job.id)
      setJobs((previous) => previous.filter((item) => item.id !== job.id))
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'Could not delete the application.'),
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="container dashboard">
        <div className="page-head">
          <div>
            <h1>Dashboard</h1>
            <p className="muted">
              Track every application from applied to selected.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateForm}
          >
            + Add application
          </button>
        </div>

        <section className="stats-grid" aria-label="Application summary">
          <StatCard label="Total" value={stats.total} tone="total" />
          <StatCard label="Applied" value={stats.applied} tone="applied" />
          <StatCard
            label="Interview"
            value={stats.interview}
            tone="interview"
          />
          <StatCard label="Selected" value={stats.selected} tone="selected" />
          <StatCard label="Rejected" value={stats.rejected} tone="rejected" />
        </section>

        <FilterBar
          status={status}
          onStatusChange={setStatus}
          search={search}
          onSearchChange={setSearch}
          resultCount={filteredJobs.length}
        />

        {error && (
          <div className="alert alert-error alert-dismissible" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="alert-close"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <span className="spinner" aria-hidden="true" />
            Loading your applications...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-state">
            <h2>
              {jobs.length === 0
                ? 'No applications yet'
                : 'No matching applications'}
            </h2>
            <p className="muted">
              {jobs.length === 0
                ? 'Add your first job application to start tracking your progress.'
                : 'Try a different status or search term.'}
            </p>
            {jobs.length === 0 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={openCreateForm}
              >
                + Add application
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setStatus('all')
                  setSearch('')
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <section className="job-grid">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onEdit={openEditForm}
                onDelete={handleDelete}
                deleting={deletingId === job.id}
              />
            ))}
          </section>
        )}
      </main>

      {formOpen && (
        <JobForm
          key={editingJob ? `edit-${editingJob.id}` : 'new'}
          job={editingJob}
          onClose={closeForm}
          onSubmit={handleSave}
          saving={saving}
        />
      )}
    </div>
  )
}
