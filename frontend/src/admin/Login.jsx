import { useState } from 'react'
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { loginAdmin } from './api'

export default function Login({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both Gmail and password.')
      return
    }

    setSubmitting(true)
    try {
      const data = await loginAdmin({ email: email.trim(), password })
      onSuccess(data.admin)
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F0EEFD] text-[#15172A] flex items-center justify-center px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#BDCEF6]/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#F8D3D2]/65 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-8 sm:p-10 shadow-[0_24px_60px_rgba(21,23,42,0.10)] backdrop-blur-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#15172A] text-[#F0EEFD] shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5e668c]">
            Triga Technology
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#15172A]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#4a5173]">
            Restricted access. Enter authorized credentials to continue.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#e79a96] bg-[#F8D3D2]/55 px-4 py-3 text-sm text-[#7a2021]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-semibold text-[#15172A]"
            >
              Gmail
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646d96]" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@triga.com"
                className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] py-3 pl-10 pr-4 text-sm text-[#15172A] placeholder-[#8b93b8] outline-none transition focus:border-[#97B9F0] focus:bg-white focus:ring-4 focus:ring-[#BDCEF6]/40"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-semibold text-[#15172A]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646d96]" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] py-3 pl-10 pr-11 text-sm text-[#15172A] placeholder-[#8b93b8] outline-none transition focus:border-[#97B9F0] focus:bg-white focus:ring-4 focus:ring-[#BDCEF6]/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#646d96] transition hover:bg-[#DCDFF7]/60 hover:text-[#15172A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15172A] px-5 py-3.5 text-sm font-bold text-[#F0EEFD] shadow-[0_12px_24px_rgba(21,23,42,0.18)] transition hover:bg-[#232645] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <span>{submitting ? 'Verifying...' : 'Open Admin Panel'}</span>
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  )
}
