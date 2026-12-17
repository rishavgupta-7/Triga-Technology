import { useEffect, useState } from 'react'
import {
  BookOpen,
  Briefcase,
  ClipboardList,
  Database,
  FileCode2,
  Layers,
  LayoutPanelTop,
  LayoutTemplate,
  LogOut,
  Mail,
  MessageSquareQuote,
  PanelBottom,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import { createUser, getAdminOrders, getAdminOverview, logoutAdmin } from './api'
import FirstSectionEditor from './FirstSectionEditor'
import NavbarEditor from './NavbarEditor'
import SecondSectionEditor from './SecondSectionEditor'
import ThirdSectionEditor from './ThirdSectionEditor'
import FourthSectionEditor from './FourthSectionEditor'
import ServicesPageEditor from './ServicesPageEditor'
import CaseStudiesEditor from './CaseStudiesEditor'
import OrdersManager from './OrdersManager'
import OrderPageEditor from './OrderPageEditor'
import NotificationSettings from './NotificationSettings'
import FooterEditor from './FooterEditor'

export default function AdminPanel({ admin, onLogout }) {
  const [section, setSection] = useState('orders')
  const [orderCounts, setOrderCounts] = useState(null)
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)
  const [loggingOut, setLoggingOut] = useState(false)

  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  useEffect(() => {
    let active = true

    getAdminOverview()
      .then((data) => {
        if (!active) return
        setOverview(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onLogout()
          return
        }
        setError(err.message || 'Failed to load admin overview.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    getAdminOrders()
      .then((data) => {
        if (active && data?.counts) {
          setOrderCounts(data.counts)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [refreshTick, onLogout])

  const triggerRefresh = () => {
    setLoading(true)
    setError('')
    setRefreshTick((tick) => tick + 1)
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logoutAdmin()
    } finally {
      setLoggingOut(false)
      onLogout()
    }
  }

  const handleAddUser = async (event) => {
    event.preventDefault()
    setCreateError('')

    if (!newEmail.trim()) {
      setCreateError('Email is required.')
      return
    }

    setCreating(true)
    try {
      await createUser({ email: newEmail.trim(), name: newName.trim() })
      setNewEmail('')
      setNewName('')
      triggerRefresh()
    } catch (err) {
      if (err.status === 401) {
        onLogout()
        return
      }
      setCreateError(err.message || 'Could not add user.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#F0EEFD] text-[#15172A]">
      <header className="border-b border-[#DCDFF7] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#15172A] text-[#F0EEFD]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-[#15172A]">
                Triga Admin Panel
              </h1>
              <p className="text-xs text-[#4a5173]">
                Signed in as <span className="font-semibold">{admin.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={triggerRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff] disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3B7A4] px-4 py-2 text-xs font-bold text-[#15172A] transition hover:brightness-95 disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSection('orders')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'orders'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Client Orders</span>
            {orderCounts?.NEW > 0 && (
              <span className="rounded-full bg-[#F3B7A4] px-2 py-0.5 text-[10px] font-extrabold text-[#15172A]">
                {orderCounts.NEW} new
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSection('navbar')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'navbar'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <LayoutPanelTop className="h-4 w-4" />
            <span>Navbar Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('first-section')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'first-section'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <LayoutTemplate className="h-4 w-4" />
            <span>First Section</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('second-section')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'second-section'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Second Section</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('third-section')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'third-section'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Third Section</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('fourth-section')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'fourth-section'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <MessageSquareQuote className="h-4 w-4" />
            <span>Fourth Section</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('services-page')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'services-page'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Services Page</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('case-studies')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'case-studies'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <FileCode2 className="h-4 w-4" />
            <span>Case Studies</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('order-page')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'order-page'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Order Form</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('footer')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'footer'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <PanelBottom className="h-4 w-4" />
            <span>Footer</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('notifications')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'notifications'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>Email Alerts</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('overview')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              section === 'overview'
                ? 'bg-[#15172A] text-[#F0EEFD] shadow-sm'
                : 'border border-[#DCDFF7] bg-white/85 text-[#4a5173] hover:bg-white'
            }`}
          >
            <Database className="h-4 w-4" />
            <span>Overview & Users</span>
          </button>
        </div>

        {section === 'orders' && (
          <OrdersManager
            onUnauthorized={onLogout}
            onCountsChange={setOrderCounts}
          />
        )}

        {section === 'navbar' && <NavbarEditor onUnauthorized={onLogout} />}

        {section === 'first-section' && (
          <FirstSectionEditor onUnauthorized={onLogout} />
        )}

        {section === 'second-section' && (
          <SecondSectionEditor onUnauthorized={onLogout} />
        )}

        {section === 'third-section' && (
          <ThirdSectionEditor onUnauthorized={onLogout} />
        )}

        {section === 'fourth-section' && (
          <FourthSectionEditor onUnauthorized={onLogout} />
        )}

        {section === 'services-page' && (
          <ServicesPageEditor onUnauthorized={onLogout} />
        )}

        {section === 'case-studies' && (
          <CaseStudiesEditor onUnauthorized={onLogout} />
        )}

        {section === 'order-page' && (
          <OrderPageEditor onUnauthorized={onLogout} />
        )}

        {section === 'footer' && <FooterEditor onUnauthorized={onLogout} />}

        {section === 'notifications' && (
          <NotificationSettings onUnauthorized={onLogout} />
        )}

        {section === 'overview' && (
          <div className="space-y-8">
            {error && (
              <div className="rounded-2xl border border-[#e79a96] bg-[#F8D3D2]/60 px-4 py-3 text-sm text-[#7a2021]">
                {error}
              </div>
            )}

            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5e668c]">
                    Database Status
                  </span>
                  <Database className="h-4 w-4 text-[#15172A]" />
                </div>
                <p className="mt-3 text-2xl font-bold capitalize">
                  {overview?.stats?.database || (loading ? '...' : 'unknown')}
                </p>
                <p className="mt-1 text-xs text-[#5e668c]">PostgreSQL via Prisma</p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5e668c]">
                    Users in DB
                  </span>
                  <Users className="h-4 w-4 text-[#15172A]" />
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {overview?.stats?.userCount ?? (loading ? '...' : 0)}
                </p>
                <p className="mt-1 text-xs text-[#5e668c]">Managed user records</p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5e668c]">
                    API Uptime
                  </span>
                  <Server className="h-4 w-4 text-[#15172A]" />
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {overview?.stats ? `${overview.stats.uptimeSeconds}s` : loading ? '...' : '—'}
                </p>
                <p className="mt-1 text-xs text-[#5e668c]">Authenticated session active</p>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-5">
              <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm lg:col-span-2">
                <h2 className="text-base font-bold text-[#15172A]">Add User Record</h2>
                <p className="mt-1 text-xs text-[#5e668c]">
                  Protected endpoint (requires active admin session).
                </p>

                {createError && (
                  <div className="mt-4 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/60 px-3 py-2 text-xs text-[#7a2021]">
                    {createError}
                  </div>
                )}

                <form onSubmit={handleAddUser} className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3.5 py-2.5 text-sm outline-none focus:border-[#97B9F0] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Optional name"
                      className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3.5 py-2.5 text-sm outline-none focus:border-[#97B9F0] focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#15172A] px-4 py-2.5 text-xs font-bold text-[#F0EEFD] transition hover:bg-[#232645] disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{creating ? 'Saving...' : 'Create User'}</span>
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm lg:col-span-3">
                <h2 className="text-base font-bold text-[#15172A]">Recent Users</h2>
                <p className="mt-1 text-xs text-[#5e668c]">
                  Latest records stored in PostgreSQL.
                </p>

                <div className="mt-4 overflow-x-auto">
                  {loading ? (
                    <p className="text-sm text-[#5e668c]">Loading records...</p>
                  ) : overview?.recentUsers?.length ? (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#DCDFF7] text-xs uppercase text-[#5e668c]">
                          <th className="py-2 pr-4 font-semibold">Email</th>
                          <th className="py-2 pr-4 font-semibold">Name</th>
                          <th className="py-2 font-semibold">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef1ff]">
                        {overview.recentUsers.map((user) => (
                          <tr key={user.id}>
                            <td className="py-2.5 pr-4 font-medium">{user.email}</td>
                            <td className="py-2.5 pr-4 text-[#4a5173]">{user.name || '—'}</td>
                            <td className="py-2.5 text-xs text-[#5e668c]">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="rounded-xl bg-[#F8F9FF] px-4 py-6 text-center text-sm text-[#5e668c]">
                      No user records yet.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
