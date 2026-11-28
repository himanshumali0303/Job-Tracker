import { formatDate, STATUS_LABELS } from '../utils/format'

export default function JobCard({ job, onEdit, onDelete, deleting }) {
  return (
    <article className="job-card">
      <div className="job-card-head">
        <div className="job-title">
          <h3>{job.company_name}</h3>
          <p className="job-role">{job.job_role}</p>
        </div>
        <span className={`badge badge-${job.status}`}>
          {STATUS_LABELS[job.status] || job.status}
        </span>
      </div>

      <div className="job-meta">
        <div>
          <span className="meta-label">Location</span>
          <span className="meta-value">{job.location}</span>
        </div>
        <div>
          <span className="meta-label">Applied on</span>
          <span className="meta-value">{formatDate(job.applied_date)}</span>
        </div>
      </div>

      {job.description && <p className="job-description">{job.description}</p>}

      <div className="job-actions">
        <button
          type="button"
          className="btn btn-small btn-secondary"
          onClick={() => onEdit(job)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-small btn-danger-ghost"
          onClick={() => onDelete(job)}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  )
}
