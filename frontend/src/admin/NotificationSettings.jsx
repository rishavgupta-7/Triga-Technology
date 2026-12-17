import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react'
import {
  getAdminNotifications,
  saveAdminNotifications,
  sendTestAdminNotification,
} from './api'

const GMAIL_RE = /^[^\s@]+@(gmail\.com|googlemail\.com)$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function NotificationSettings({ onUnauthorized }) {
  const [form, setForm] = useState({
    primaryGmail: '',
    secondaryEmail: '',
    thirdEmail: '',
    senderGmail: '',
    smtpPass: '',
    clearSmtpPass: false,
    enabled: true,
  })
  const [meta, setMeta] = useState({
    hasSmtpPass: false,
    envSmtpConfigured: false,
    updatedAt: null,
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminNotifications()
      .then((data) => {
        if (!active) return
        const s = data?.settings || {}
        setForm({
          primaryGmail: s.primaryGmail || '',
          secondaryEmail: s.secondaryEmail || '',
          thirdEmail: s.thirdEmail || '',
          senderGmail: s.senderGmail || '',
          smtpPass: '',
          clearSmtpPass: false,
          enabled: typeof s.enabled === 'boolean' ? s.enabled : true,
        })
        setMeta({
          hasSmtpPass: Boolean(s.hasSmtpPass),
          envSmtpConfigured: Boolean(s.envSmtpConfigured),
          updatedAt: s.updatedAt || null,
        })
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load email notification settings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [onUnauthorized, reloadTick])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadTick((t) => t + 1)
  }

  const handleSave = async (e) => {
    e?.preventDefault()
    setError('')
    setStatusMessage('')

    const primary = form.primaryGmail.trim().toLowerCase()
    const secondary = form.secondaryEmail.trim().toLowerCase()
    const third = form.thirdEmail.trim().toLowerCase()
    const sender = form.senderGmail.trim().toLowerCase()

    if (!primary) {
      setError('Primary Gmail (Email #1) is compulsory.')
      return
    }
    if (!GMAIL_RE.test(primary)) {
      setError('Primary Email #1 must be a valid @gmail.com address.')
      return
    }
    if (secondary && !EMAIL_RE.test(secondary)) {
      setError('Notification Email #2 is not a valid email address.')
      return
    }
    if (third && !EMAIL_RE.test(third)) {
      setError('Notification Email #3 is not a valid email address.')
      return
    }
    if (sender && !EMAIL_RE.test(sender)) {
      setError('Sender Gmail address is not a valid email address.')
      return
    }

    setSaving(true)
    try {
      const data = await saveAdminNotifications({
        primaryGmail: primary,
        secondaryEmail: secondary,
        thirdEmail: third,
        senderGmail: sender,
        smtpPass: form.smtpPass,
        clearSmtpPass: form.clearSmtpPass,
        enabled: form.enabled,
      })
      const s = data.settings
      setForm({
        primaryGmail: s.primaryGmail || '',
        secondaryEmail: s.secondaryEmail || '',
        thirdEmail: s.thirdEmail || '',
        senderGmail: s.senderGmail || '',
        smtpPass: '',
        clearSmtpPass: false,
        enabled: s.enabled,
      })
      setMeta({
        hasSmtpPass: Boolean(s.hasSmtpPass),
        envSmtpConfigured: Boolean(s.envSmtpConfigured),
        updatedAt: s.updatedAt || null,
      })
      setStatusMessage(
        'Order email notification settings saved. New orders will notify your configured emails.'
      )
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save notification settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleTestEmail = async () => {
    setError('')
    setStatusMessage('')
    setTesting(true)
    try {
      const res = await sendTestAdminNotification()
      setStatusMessage(
        `Test email sent to: ${(res.recipients || []).join(', ')}`
      )
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to send test email.')
    } finally {
      setTesting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading order email notification settings...
        </p>
      </div>
    )
  }

  const hasAnySmtp = meta.hasSmtpPass || meta.envSmtpConfigured

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-[#15172A]" />
            <h2 className="text-lg font-bold text-[#15172A]">
              Order Email Notifications (Gmail)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#5e668c]">
            Configure up to 3 email addresses notified immediately whenever a client submits the order form. One Gmail address is compulsory.
            {meta.updatedAt
              ? ` Last saved: ${new Date(meta.updatedAt).toLocaleString()}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={testing || saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff] disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{testing ? 'Sending Test...' : 'Send Test Email'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || testing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15172A] px-4 py-2 text-xs font-bold text-[#F0EEFD] transition hover:bg-[#232645] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Email Settings'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e79a96] bg-[#F8D3D2]/60 px-4 py-3 text-sm text-[#7a2021]">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#97B9F0] bg-[#BDCEF6]/35 px-4 py-3 text-sm font-medium text-[#15172A]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2251a8]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {!hasAnySmtp && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#edd699] bg-[#fff9ea] px-4 py-3.5 text-xs text-[#734e0c]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b7791f]" />
          <div>
            <span className="font-bold">Gmail App Password needed to send mail:</span>{' '}
            Enter your Sender Gmail &amp; 16-character Google App Password below (or set{' '}
            <code className="font-mono">GMAIL_USER</code> and{' '}
            <code className="font-mono">GMAIL_APP_PASSWORD</code> in{' '}
            <code className="font-mono">backend/.env</code>) so orders trigger live emails.
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-5 lg:grid-cols-2">
        {/* 3 Recipient Slots */}
        <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#15172A]">
                Notification Recipients (Up to 3 Emails)
              </h3>
              <p className="text-xs text-[#5e668c]">
                All configured addresses receive a copy of every new client order.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#15172A] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => {
                  setStatusMessage('')
                  setForm((prev) => ({ ...prev, enabled: e.target.checked }))
                }}
                className="h-4 w-4 rounded border-[#DCDFF7] accent-[#15172A]"
              />
              <span>Enabled</span>
            </label>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#15172A]">
                Email #1 — Primary Gmail
              </label>
              <span className="rounded-full bg-[#F8D3D2] px-2 py-0.5 text-[10px] font-bold text-[#7a2021]">
                Compulsory Gmail
              </span>
            </div>
            <input
              type="email"
              required
              value={form.primaryGmail}
              onChange={(e) => {
                setStatusMessage('')
                setForm((prev) => ({ ...prev, primaryGmail: e.target.value }))
              }}
              placeholder="yourname@gmail.com"
              className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0]"
            />
            <p className="mt-1 text-[11px] text-[#5e668c]">
              Must be a valid <code className="font-mono">@gmail.com</code> address.
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#15172A]">
                Email #2 — Secondary Email
              </label>
              <span className="rounded-full bg-[#eef1ff] px-2 py-0.5 text-[10px] font-semibold text-[#5e668c]">
                Optional
              </span>
            </div>
            <input
              type="email"
              value={form.secondaryEmail}
              onChange={(e) => {
                setStatusMessage('')
                setForm((prev) => ({ ...prev, secondaryEmail: e.target.value }))
              }}
              placeholder="teammate@gmail.com or hello@company.com"
              className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#15172A]">
                Email #3 — Third Email
              </label>
              <span className="rounded-full bg-[#eef1ff] px-2 py-0.5 text-[10px] font-semibold text-[#5e668c]">
                Optional
              </span>
            </div>
            <input
              type="email"
              value={form.thirdEmail}
              onChange={(e) => {
                setStatusMessage('')
                setForm((prev) => ({ ...prev, thirdEmail: e.target.value }))
              }}
              placeholder="backup@gmail.com or sales@company.com"
              className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0]"
            />
          </div>
        </div>

        {/* Gmail SMTP Credentials */}
        <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <KeyRound className="h-4 w-4 text-[#15172A]" />
                <h3 className="text-sm font-bold text-[#15172A]">
                  Gmail Sender Credentials (SMTP)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#5e668c]">
                Used to authenticate with Gmail when sending order notifications.
              </p>
            </div>
            {meta.hasSmtpPass ? (
              <span className="shrink-0 rounded-full bg-[#e3f6eb] px-2.5 py-1 text-[10px] font-bold text-[#186a3b]">
                App Password Saved
              </span>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#15172A]">
              Sender Gmail Address (Optional)
            </label>
            <input
              type="email"
              value={form.senderGmail}
              onChange={(e) => {
                setStatusMessage('')
                setForm((prev) => ({ ...prev, senderGmail: e.target.value }))
              }}
              placeholder={form.primaryGmail || 'Defaults to Primary Gmail #1'}
              className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0]"
            />
            <p className="mt-1 text-[11px] text-[#5e668c]">
              Leave blank to send using your Primary Gmail #1 address.
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#15172A]">
                Gmail App Password
              </label>
              {meta.hasSmtpPass && !form.clearSmtpPass && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusMessage('')
                    setForm((prev) => ({
                      ...prev,
                      smtpPass: '',
                      clearSmtpPass: true,
                    }))
                  }}
                  className="text-[11px] font-semibold text-[#7a2021] hover:underline cursor-pointer"
                >
                  Clear saved password
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={form.smtpPass}
                onChange={(e) => {
                  setStatusMessage('')
                  setForm((prev) => ({
                    ...prev,
                    smtpPass: e.target.value,
                    clearSmtpPass: false,
                  }))
                }}
                placeholder={
                  meta.hasSmtpPass && !form.clearSmtpPass
                    ? '•••••••••••••••• (leave blank to keep existing)'
                    : '16-character Google App Password'
                }
                className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5 pr-10 text-sm font-mono text-[#15172A] outline-none transition focus:border-[#97B9F0]"
              />
              <button
                type="button"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e668c] hover:text-[#15172A] cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#5e668c]">
              In your Google Account, go to <strong>Security → 2-Step Verification → App passwords</strong>, create an app password for &ldquo;Mail&rdquo;, and paste the 16 characters here. Then save and click <strong>Send Test Email</strong>.
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}
