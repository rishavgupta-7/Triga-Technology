const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const error = new Error(data?.error || 'Request failed')
    error.status = response.status
    throw error
  }

  return data
}

export function loginAdmin({ email, password }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function getCurrentAdmin() {
  return apiRequest('/api/auth/me')
}

export function logoutAdmin() {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
  })
}

export function getAdminOverview() {
  return apiRequest('/api/admin/overview')
}

export function createUser({ email, name }) {
  return apiRequest('/api/users', {
    method: 'POST',
    body: JSON.stringify({ email, name }),
  })
}

export function getAdminNavbar() {
  return apiRequest('/api/admin/navbar')
}

export function saveAdminNavbar(config) {
  return apiRequest('/api/admin/navbar', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminNavbar() {
  return apiRequest('/api/admin/navbar/reset', {
    method: 'POST',
  })
}

export function getAdminFirstSection() {
  return apiRequest('/api/admin/first-section')
}

export function saveAdminFirstSection(config) {
  return apiRequest('/api/admin/first-section', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminFirstSection() {
  return apiRequest('/api/admin/first-section/reset', {
    method: 'POST',
  })
}

export function getAdminSecondSection() {
  return apiRequest('/api/admin/second-section')
}

export function saveAdminSecondSection(config) {
  return apiRequest('/api/admin/second-section', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminSecondSection() {
  return apiRequest('/api/admin/second-section/reset', {
    method: 'POST',
  })
}

export function getAdminThirdSection() {
  return apiRequest('/api/admin/third-section')
}

export function saveAdminThirdSection(config) {
  return apiRequest('/api/admin/third-section', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminThirdSection() {
  return apiRequest('/api/admin/third-section/reset', {
    method: 'POST',
  })
}

export function getAdminFourthSection() {
  return apiRequest('/api/admin/fourth-section')
}

export function saveAdminFourthSection(config) {
  return apiRequest('/api/admin/fourth-section', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminFourthSection() {
  return apiRequest('/api/admin/fourth-section/reset', {
    method: 'POST',
  })
}

export function getAdminServicesPage() {
  return apiRequest('/api/admin/services-page')
}

export function saveAdminServicesPage(config) {
  return apiRequest('/api/admin/services-page', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminServicesPage() {
  return apiRequest('/api/admin/services-page/reset', {
    method: 'POST',
  })
}

export function getAdminCaseStudies() {
  return apiRequest('/api/admin/case-studies')
}

export function saveAdminCaseStudies(config) {
  return apiRequest('/api/admin/case-studies', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminCaseStudies() {
  return apiRequest('/api/admin/case-studies/reset', {
    method: 'POST',
  })
}

export function getAdminOrders() {
  return apiRequest('/api/admin/orders')
}

export function updateAdminOrder(id, payload) {
  return apiRequest(`/api/admin/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteAdminOrder(id) {
  return apiRequest(`/api/admin/orders/${id}`, {
    method: 'DELETE',
  })
}

export function getAdminOrderPage() {
  return apiRequest('/api/admin/order-page')
}

export function saveAdminOrderPage(config) {
  return apiRequest('/api/admin/order-page', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminOrderPage() {
  return apiRequest('/api/admin/order-page/reset', {
    method: 'POST',
  })
}

export function getAdminNotifications() {
  return apiRequest('/api/admin/notifications')
}

export function saveAdminNotifications(settings) {
  return apiRequest('/api/admin/notifications', {
    method: 'PUT',
    body: JSON.stringify({ settings }),
  })
}

export function sendTestAdminNotification() {
  return apiRequest('/api/admin/notifications/test', {
    method: 'POST',
  })
}

export function getAdminFooter() {
  return apiRequest('/api/admin/footer')
}

export function saveAdminFooter(config) {
  return apiRequest('/api/admin/footer', {
    method: 'PUT',
    body: JSON.stringify({ config }),
  })
}

export function resetAdminFooter() {
  return apiRequest('/api/admin/footer/reset', {
    method: 'POST',
  })
}
