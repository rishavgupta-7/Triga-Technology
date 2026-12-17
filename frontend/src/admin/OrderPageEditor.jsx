import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  getAdminOrderPage,
  resetAdminOrderPage,
  saveAdminOrderPage,
} from './api'
import { DEFAULT_ORDER_PAGE } from '../Ui/OrderServicePage'

const TABS = [
  { id: 'fields', label: 'Headings & Form Fields' },
  { id: 'options', label: 'Service, Budget & Timeline' },
  { id: 'sidebar', label: 'Sidebar & Contact Info' },
  { id: 'theme', label: 'Colors' },
]

const SERVICE_ICON_OPTIONS = [
  'ShoppingBag',
  'Smartphone',
  'Utensils',
  'LayoutTemplate',
  'Code2',
  'Globe',
  'Layers',
  'Sparkles',
  'Rocket',
  'ShieldCheck',
  'Zap',
  'Briefcase',
]

const COMMITMENT_ICON_OPTIONS = [
  'Clock',
  'Users',
  'Award',
  'Headphones',
  'ShieldCheck',
  'Sparkles',
  'Rocket',
  'Zap',
]

function moveItem(list, index, direction) {
  const next = [...list]
  const target = index + direction
  if (target < 0 || target >= next.length) return list
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

function InputField({ label, value, onChange, placeholder = '', hint = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#15172A]">{label}</label>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0] focus:bg-white"
      />
      {hint ? <p className="mt-1 text-[11px] text-[#5e668c]">{hint}</p> : null}
    </div>
  )
}

function TextAreaField({ label, value, onChange, rows = 3, placeholder = '', hint = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#15172A]">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none transition focus:border-[#97B9F0] focus:bg-white"
      />
      {hint ? <p className="mt-1 text-[11px] text-[#5e668c]">{hint}</p> : null}
    </div>
  )
}

function ToggleField({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#15172A] cursor-pointer select-none">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-[#DCDFF7] accent-[#15172A]"
      />
      <span>{label}</span>
    </label>
  )
}

function ColorField({ label, value, onChange, fallback = '#f49f77' }) {
  const safeHex = /^#([0-9a-f]{6})$/i.test(value || '') ? value : fallback
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#15172A]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 cursor-pointer rounded-xl border border-[#DCDFF7] bg-white p-1"
        />
        <input
          type="text"
          value={value ?? fallback}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-2 text-xs font-mono text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
        />
      </div>
    </div>
  )
}

export default function OrderPageEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('fields')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminOrderPage()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_ORDER_PAGE)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load Order Form configuration.')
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
    setReloadTick((tick) => tick + 1)
  }

  const updateField = (field, value) => {
    setStatusMessage('')
    setConfig((prev) => ({ ...prev, [field]: value }))
  }

  const updateServiceOption = (index, patch) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.serviceOptions || [])]
      if (!next[index]) return prev
      next[index] = { ...next[index], ...patch }
      return { ...prev, serviceOptions: next }
    })
  }

  const handleStudioImageUpload = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'image/avif',
      'image/bmp',
      'image/svg+xml',
    ]
    if (file.type && !allowedTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Studio image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        updateField('studioImageUrl', reader.result)
      }
    }
    reader.onerror = () => setError('Could not read the selected image file.')
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminOrderPage(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Order Service Form changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save Order Form configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminOrderPage()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Order Service Form reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset Order Form configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading Order Service Form configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Order Form Editor
          </h2>
          <p className="mt-1 text-sm text-[#5e668c]">
            {error || 'Unable to connect to the backend API.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15172A] px-4 py-2 text-xs font-bold text-[#F0EEFD] transition hover:bg-[#232645] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setConfig(DEFAULT_ORDER_PAGE)
              setError('')
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-4 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff] cursor-pointer"
          >
            <span>Open with Default Values</span>
          </button>
        </div>
      </div>
    )
  }

  const serviceOptions = config.serviceOptions || []
  const budgetOptions = config.budgetOptions || []
  const timelineOptions = config.timelineOptions || []
  const commitments = config.commitments || []

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">
            Order Service Form Editor
          </h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Customize every heading, field label, service/budget/timeline option, sidebar info, and color on <code className="font-mono">/order-service</code>.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/order-service"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview /order-service</span>
          </a>

          <button
            type="button"
            onClick={handleReset}
            disabled={resetting || saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#F8D3D2]/40 disabled:opacity-60 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{resetting ? 'Resetting...' : 'Reset Defaults'}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || resetting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15172A] px-4 py-2 text-xs font-bold text-[#F0EEFD] transition hover:bg-[#232645] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Order Form'}</span>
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

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#15172A] text-[#F0EEFD]'
                : 'border border-[#DCDFF7] bg-[#F8F9FF] text-[#4a5173] hover:bg-[#eef1ff]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'fields' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <h3 className="text-sm font-bold">Page Header &amp; Form Title</h3>
              <InputField
                label="Top Badge Pill"
                value={config.badgeText}
                onChange={(val) => updateField('badgeText', val)}
                placeholder="Start Your Project • Order Form"
              />
              <InputField
                label="Main Page Heading"
                value={config.heading}
                onChange={(val) => updateField('heading', val)}
                placeholder="Let's Build Your Next Project"
              />
              <TextAreaField
                label="Page Subheading"
                rows={2}
                value={config.subheading}
                onChange={(val) => updateField('subheading', val)}
              />
              <InputField
                label="Form Card Title"
                value={config.formHeading}
                onChange={(val) => updateField('formHeading', val)}
                placeholder="The Order & Request Form"
              />
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <h3 className="text-sm font-bold">Confirmation Screen (After Submit)</h3>
              <InputField
                label="Success Heading"
                value={config.successHeading}
                onChange={(val) => updateField('successHeading', val)}
                placeholder="Order Request Received!"
              />
              <TextAreaField
                label="Success Message"
                rows={2}
                value={config.successMessage}
                onChange={(val) => updateField('successMessage', val)}
              />
              <InputField
                label="Reset Button Label"
                value={config.successButtonLabel}
                onChange={(val) => updateField('successButtonLabel', val)}
                placeholder="Submit Another Request"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <h3 className="text-sm font-bold">Form Field Labels &amp; Placeholders</h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Full Name Label"
                value={config.fullNameLabel}
                onChange={(val) => updateField('fullNameLabel', val)}
              />
              <InputField
                label="Full Name Placeholder"
                value={config.fullNamePlaceholder}
                onChange={(val) => updateField('fullNamePlaceholder', val)}
              />
              <InputField
                label="Email Label"
                value={config.emailLabel}
                onChange={(val) => updateField('emailLabel', val)}
              />
              <InputField
                label="Email Placeholder"
                value={config.emailPlaceholder}
                onChange={(val) => updateField('emailPlaceholder', val)}
              />
            </div>

            <div className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#15172A]">
                  Phone Field
                </span>
                <ToggleField
                  label="Visible"
                  checked={config.showPhoneField}
                  onChange={(val) => updateField('showPhoneField', val)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Phone Label"
                  value={config.phoneLabel}
                  onChange={(val) => updateField('phoneLabel', val)}
                />
                <InputField
                  label="Phone Placeholder"
                  value={config.phonePlaceholder}
                  onChange={(val) => updateField('phonePlaceholder', val)}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Project Brief Label"
                value={config.briefLabel}
                onChange={(val) => updateField('briefLabel', val)}
              />
              <InputField
                label="Project Brief Placeholder"
                value={config.briefPlaceholder}
                onChange={(val) => updateField('briefPlaceholder', val)}
              />
            </div>

            <InputField
              label="Terms Checkbox Text"
              value={config.termsText}
              onChange={(val) => updateField('termsText', val)}
            />

            <InputField
              label="Submit Button Label"
              value={config.submitButtonLabel}
              onChange={(val) => updateField('submitButtonLabel', val)}
            />
          </div>
        </div>
      )}

      {activeTab === 'options' && (
        <div className="space-y-6">
          {/* Service Options */}
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">
                  Service Selection Cards ({serviceOptions.length}/12)
                </h3>
                <p className="text-xs text-[#5e668c]">
                  Services clients can pick when placing an order.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <ToggleField
                  label="Show Section"
                  checked={config.showServiceSelection}
                  onChange={(val) => updateField('showServiceSelection', val)}
                />
                {serviceOptions.length < 12 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = serviceOptions.length + 1
                      updateField('serviceOptions', [
                        ...serviceOptions,
                        {
                          id: `service-${nextIdx}`,
                          title: `New Service ${nextIdx}`,
                          subtitle: 'Custom Build',
                          iconName: 'LayoutTemplate',
                          iconBg: '#e9f0ff',
                          iconColor: '#3a63d8',
                        },
                      ])
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#BDCEF6] px-3 py-1.5 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Service Option</span>
                  </button>
                )}
              </div>
            </div>

            <InputField
              label="Section Label"
              value={config.serviceSelectionLabel}
              onChange={(val) => updateField('serviceSelectionLabel', val)}
            />

            <div className="grid gap-3 md:grid-cols-2">
              {serviceOptions.map((opt, idx) => (
                <div
                  key={`${opt.id}-${idx}`}
                  className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5e668c]">
                      Option #{idx + 1} ({opt.id})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateField(
                            'serviceOptions',
                            moveItem(serviceOptions, idx, -1)
                          )
                        }
                        className="rounded-lg border border-[#DCDFF7] bg-white p-1 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === serviceOptions.length - 1}
                        onClick={() =>
                          updateField(
                            'serviceOptions',
                            moveItem(serviceOptions, idx, 1)
                          )
                        }
                        className="rounded-lg border border-[#DCDFF7] bg-white p-1 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'serviceOptions',
                            serviceOptions.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1 text-[#7a2021] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <InputField
                      label="Title"
                      value={opt.title}
                      onChange={(val) => updateServiceOption(idx, { title: val })}
                    />
                    <InputField
                      label="Subtitle"
                      value={opt.subtitle}
                      onChange={(val) =>
                        updateServiceOption(idx, { subtitle: val })
                      }
                    />
                    <InputField
                      label="Option ID (Slug)"
                      value={opt.id}
                      onChange={(val) => updateServiceOption(idx, { id: val })}
                    />
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                        Icon
                      </label>
                      <select
                        value={opt.iconName || 'LayoutTemplate'}
                        onChange={(e) =>
                          updateServiceOption(idx, { iconName: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                      >
                        {SERVICE_ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>
                    <ColorField
                      label="Icon Bg"
                      value={opt.iconBg}
                      onChange={(val) => updateServiceOption(idx, { iconBg: val })}
                      fallback="#e9f0ff"
                    />
                    <ColorField
                      label="Icon Color"
                      value={opt.iconColor}
                      onChange={(val) =>
                        updateServiceOption(idx, { iconColor: val })
                      }
                      fallback="#3a63d8"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Budget & Timeline Options */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  Budget Options ({budgetOptions.length}/8)
                </h3>
                <div className="flex items-center gap-3">
                  <ToggleField
                    label="Visible"
                    checked={config.showBudgetRange}
                    onChange={(val) => updateField('showBudgetRange', val)}
                  />
                  {budgetOptions.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField('budgetOptions', [
                          ...budgetOptions,
                          '$10,000+',
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>

              <InputField
                label="Section Label"
                value={config.budgetRangeLabel}
                onChange={(val) => updateField('budgetRangeLabel', val)}
              />

              <div className="space-y-2">
                {budgetOptions.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const next = [...budgetOptions]
                        next[idx] = e.target.value
                        updateField('budgetOptions', next)
                      }}
                      className="flex-1 rounded-lg border border-[#DCDFF7] bg-white px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'budgetOptions',
                          budgetOptions.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  Timeline Options ({timelineOptions.length}/8)
                </h3>
                <div className="flex items-center gap-3">
                  <ToggleField
                    label="Visible"
                    checked={config.showTimeline}
                    onChange={(val) => updateField('showTimeline', val)}
                  />
                  {timelineOptions.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField('timelineOptions', [
                          ...timelineOptions,
                          'Flexible Timeline',
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>

              <InputField
                label="Section Label"
                value={config.timelineLabel}
                onChange={(val) => updateField('timelineLabel', val)}
              />

              <div className="space-y-2">
                {timelineOptions.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const next = [...timelineOptions]
                        next[idx] = e.target.value
                        updateField('timelineOptions', next)
                      }}
                      className="flex-1 rounded-lg border border-[#DCDFF7] bg-white px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'timelineOptions',
                          timelineOptions.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sidebar' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold">Right Sidebar Card</h3>
              <p className="text-xs text-[#5e668c]">
                Toggle the entire sidebar column next to the order form.
              </p>
            </div>
            <ToggleField
              label="Show Sidebar"
              checked={config.showSidebar}
              onChange={(val) => updateField('showSidebar', val)}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Top Studio Banner Box</h3>
                  <ToggleField
                    label="Visible"
                    checked={config.showStudioBox}
                    onChange={(val) => updateField('showStudioBox', val)}
                  />
                </div>
                <InputField
                  label="Fallback Label"
                  value={config.studioBoxLabel}
                  onChange={(val) => updateField('studioBoxLabel', val)}
                  placeholder="Triga Technology Studio"
                />
                <div className="flex flex-wrap items-end gap-2">
                  <div className="flex-1 min-w-[200px]">
                    <InputField
                      label="Optional Studio Image URL"
                      value={
                        config.studioImageUrl?.startsWith('data:')
                          ? ''
                          : config.studioImageUrl
                      }
                      onChange={(val) => updateField('studioImageUrl', val)}
                      placeholder="https://... or upload"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3 py-2.5 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
                      onChange={handleStudioImageUpload}
                      className="hidden"
                    />
                  </label>
                  {config.studioImageUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('studioImageUrl', '')}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-2.5 py-2.5 text-xs font-semibold text-[#7a2021] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Delivery Commitment ({commitments.length}/8)
                  </h3>
                  <div className="flex items-center gap-3">
                    <ToggleField
                      label="Visible"
                      checked={config.showCommitment}
                      onChange={(val) => updateField('showCommitment', val)}
                    />
                    {commitments.length < 8 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateField('commitments', [
                            ...commitments,
                            { iconName: 'Clock', text: 'New Guarantee' },
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>

                <InputField
                  label="Section Heading"
                  value={config.commitmentHeading}
                  onChange={(val) => updateField('commitmentHeading', val)}
                />

                <div className="space-y-2">
                  {commitments.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <select
                        value={item.iconName || 'Clock'}
                        onChange={(e) => {
                          const next = [...commitments]
                          next[idx] = { ...next[idx], iconName: e.target.value }
                          updateField('commitments', next)
                        }}
                        className="rounded-lg border border-[#DCDFF7] bg-white px-2 py-1.5 text-xs text-[#15172A] outline-none"
                      >
                        {COMMITMENT_ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => {
                          const next = [...commitments]
                          next[idx] = { ...next[idx], text: e.target.value }
                          updateField('commitments', next)
                        }}
                        className="flex-1 rounded-lg border border-[#DCDFF7] bg-white px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'commitments',
                            commitments.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Testimonial Snippet</h3>
                  <ToggleField
                    label="Visible"
                    checked={config.showTestimonial}
                    onChange={(val) => updateField('showTestimonial', val)}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Avatar Initials"
                    value={config.testimonialInitials}
                    onChange={(val) => updateField('testimonialInitials', val)}
                    placeholder="RS"
                  />
                  <InputField
                    label="Author Attribution"
                    value={config.testimonialAuthor}
                    onChange={(val) => updateField('testimonialAuthor', val)}
                    placeholder="— Rohan S., HimalayanNuts"
                  />
                </div>
                <TextAreaField
                  label="Quote"
                  rows={2}
                  value={config.testimonialQuote}
                  onChange={(val) => updateField('testimonialQuote', val)}
                />
              </div>

              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Quick Contact Info</h3>
                  <ToggleField
                    label="Visible"
                    checked={config.showContactInfo}
                    onChange={(val) => updateField('showContactInfo', val)}
                  />
                </div>
                <InputField
                  label="Section Heading"
                  value={config.contactHeading}
                  onChange={(val) => updateField('contactHeading', val)}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Email Label"
                    value={config.contactEmailLabel}
                    onChange={(val) => updateField('contactEmailLabel', val)}
                  />
                  <InputField
                    label="Email Value"
                    value={config.contactEmailValue}
                    onChange={(val) => updateField('contactEmailValue', val)}
                  />
                  <InputField
                    label="Phone Label"
                    value={config.contactPhoneLabel}
                    onChange={(val) => updateField('contactPhoneLabel', val)}
                  />
                  <InputField
                    label="Phone Value"
                    value={config.contactPhoneValue}
                    onChange={(val) => updateField('contactPhoneValue', val)}
                  />
                  <InputField
                    label="Location Label"
                    value={config.contactLocationLabel}
                    onChange={(val) => updateField('contactLocationLabel', val)}
                  />
                  <InputField
                    label="Location Value"
                    value={config.contactLocationValue}
                    onChange={(val) => updateField('contactLocationValue', val)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'theme' && (
        <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
          <div>
            <h3 className="text-sm font-bold">Order Form Colors</h3>
            <p className="text-xs text-[#5e668c]">
              Adjust the submit CTA, active selection highlight, dark pills, and page background.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ColorField
              label="Submit Button (Coral)"
              value={config.accentColor}
              onChange={(val) => updateField('accentColor', val)}
              fallback="#f49f77"
            />
            <ColorField
              label="Selection Accent (Blue)"
              value={config.primaryColor}
              onChange={(val) => updateField('primaryColor', val)}
              fallback="#4a7dff"
            />
            <ColorField
              label="Dark Pill & Text"
              value={config.darkColor}
              onChange={(val) => updateField('darkColor', val)}
              fallback="#16162c"
            />
            <ColorField
              label="Page Background"
              value={config.bgColor}
              onChange={(val) => updateField('bgColor', val)}
              fallback="#f7f8fc"
            />
          </div>
        </div>
      )}
    </section>
  )
}
