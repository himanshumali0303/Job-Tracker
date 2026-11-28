function formatFieldName(field) {
  const readable = field.replace(/_/g, ' ')
  return readable.charAt(0).toUpperCase() + readable.slice(1)
}

export function getErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.',
) {
  if (!error?.response) {
    if (error?.message === 'Network Error') {
      return 'Cannot reach the server. Make sure the Django backend is running.'
    }
    return fallback
  }

  const data = error.response.data

  if (!data) return fallback
  if (typeof data === 'string') return data
  if (Array.isArray(data)) return data.join(' ')
  if (data.detail) return data.detail

  const messages = Object.entries(data).map(([field, value]) => {
    const text = Array.isArray(value) ? value.join(' ') : String(value)
    return field === 'non_field_errors'
      ? text
      : `${formatFieldName(field)}: ${text}`
  })

  return messages.length ? messages.join(' ') : fallback
}
