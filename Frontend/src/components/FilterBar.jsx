import { STATUS_OPTIONS } from '../utils/format'

export default function FilterBar({
  status,
  onStatusChange,
  search,
  onSearchChange,
  resultCount,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar-filters">
        <label className="field field-inline">
          <span className="sr-only">Filter by status</span>
          <select
            className="input select"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field field-inline field-grow">
          <span className="sr-only">Search by company or role</span>
          <input
            className="input search"
            type="search"
            placeholder="Search by company or role..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </label>
      </div>

      <span className="result-count">
        {resultCount} {resultCount === 1 ? 'result' : 'results'}
      </span>
    </div>
  )
}
