import api from './axios'

export async function fetchJobs() {
  const { data } = await api.get('/jobs/')
  return data
}

export async function createJob(payload) {
  const { data } = await api.post('/jobs/', payload)
  return data
}

export async function updateJob(id, payload) {
  const { data } = await api.patch(`/jobs/${id}/`, payload)
  return data
}

export async function deleteJob(id) {
  await api.delete(`/jobs/${id}/`)
}
