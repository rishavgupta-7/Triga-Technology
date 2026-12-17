import { useCallback, useEffect, useState } from 'react'
import { getCurrentAdmin } from './api'
import Login from './Login'
import AdminPanel from './AdminPanel'

export default function AdminPortal() {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)
  const handleLogout = useCallback(() => setAdmin(null), [])

  useEffect(() => {
    // Prevent search engines from indexing the hidden admin route.
    let robotsMeta = document.querySelector('meta[name="robots"]')
    const created = !robotsMeta
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta')
      robotsMeta.setAttribute('name', 'robots')
      document.head.appendChild(robotsMeta)
    }
    const previousContent = robotsMeta.getAttribute('content')
    robotsMeta.setAttribute('content', 'noindex,nofollow')

    let active = true
    getCurrentAdmin()
      .then((data) => {
        if (active) setAdmin(data.admin)
      })
      .catch(() => {
        if (active) setAdmin(null)
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
      if (created) {
        robotsMeta.remove()
      } else if (previousContent !== null) {
        robotsMeta.setAttribute('content', previousContent)
      } else {
        robotsMeta.removeAttribute('content')
      }
    }
  }, [])

  if (checking) {
    return (
      <div className="min-h-screen w-full bg-[#F0EEFD] text-[#15172A] flex items-center justify-center">
        <div className="rounded-2xl border border-white/80 bg-white/80 px-6 py-4 text-sm font-semibold shadow-sm">
          Checking session...
        </div>
      </div>
    )
  }

  if (!admin) {
    return <Login onSuccess={(loggedInAdmin) => setAdmin(loggedInAdmin)} />
  }

  return <AdminPanel admin={admin} onLogout={handleLogout} />
}
