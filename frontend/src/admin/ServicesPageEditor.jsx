import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react'
import {
  getAdminServicesPage,
  resetAdminServicesPage,
  saveAdminServicesPage,
} from './api'
import LinkInputField from './LinkField'
import { DEFAULT_SERVICES_PAGE } from '../Ui/ServicesPage'

const TABS = [
  { id: 'overview', label: 'Banner, Filters & CTA' },
  { id: 'services', label: 'Service Cards' },
  { id: 'theme', label: 'Colors & Layout' },
]

const ICON_OPTIONS = [
  'ShoppingBag',
  'Smartphone',
  'Utensils',
  'Code2',
  'LayoutTemplate',
  'Globe',
  'Layers',
  'Sparkles',
  'Rocket',
  'ShieldCheck',
  'Zap',
  'Briefcase',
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

function ColorField({ label, value, onChange, fallback = '#e7eefe' }) {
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

export default function ServicesPageEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedCards, setExpandedCards] = useState({ 0: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminServicesPage()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_SERVICES_PAGE)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load Services Page configuration.')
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

  const updateService = (index, updater) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.services || [])]
      const current = next[index]
      if (!current) return prev
      next[index] =
        typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      return { ...prev, services: next }
    })
  }

  const toggleCardExpanded = (index) => {
    setExpandedCards((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminServicesPage(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Services Page changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save Services Page configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminServicesPage()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Services Page reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset Services Page configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading Services Page configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Services Page Editor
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
              setConfig(DEFAULT_SERVICES_PAGE)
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

  const services = config.services || []
  const categories = config.categories || []

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">Services Page Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Control the dedicated <code className="font-mono">/services</code> page banner, filter tabs, service cards, CTA buttons &amp; links, and colors.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/services"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview /services</span>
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
            <span>{saving ? 'Saving...' : 'Save Services Page'}</span>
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

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Top Banner &amp; Brand Header</h3>
                  <p className="text-xs text-[#5e668c]">
                    Pastel gradient header shown at the top of /services.
                  </p>
                </div>
                <ToggleField
                  label="Show Banner"
                  checked={config.showBanner}
                  onChange={(val) => updateField('showBanner', val)}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#15172A]">
                  Show Triga Logo Lockup
                </span>
                <ToggleField
                  label="Visible"
                  checked={config.showLogo}
                  onChange={(val) => updateField('showLogo', val)}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Brand Title"
                  value={config.brandTitle}
                  onChange={(val) => updateField('brandTitle', val)}
                  placeholder="TRIGA"
                />
                <InputField
                  label="Brand Subtitle"
                  value={config.brandSubtitle}
                  onChange={(val) => updateField('brandSubtitle', val)}
                  placeholder="TECHNOLOGY"
                />
              </div>

              <InputField
                label="Header Badge Pill"
                value={config.badgeText}
                onChange={(val) => updateField('badgeText', val)}
                placeholder="Triga Technology • Services Provided"
              />

              <InputField
                label="Page Heading"
                value={config.heading}
                onChange={(val) => updateField('heading', val)}
                placeholder="Our Services"
              />

              <TextAreaField
                label="Page Subheading"
                rows={2}
                value={config.subheading}
                onChange={(val) => updateField('subheading', val)}
                placeholder="Brief, results-driven solutions engineered to grow your business."
              />
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold">Filter Tabs</h3>
                    <p className="text-xs text-[#5e668c]">
                      Category filter pills rendered above the service cards.
                    </p>
                  </div>
                  <ToggleField
                    label="Show Filters"
                    checked={config.showFilters}
                    onChange={(val) => updateField('showFilters', val)}
                  />
                </div>

                <InputField
                  label="Default &ldquo;All&rdquo; Tab Label"
                  value={config.allFilterLabel}
                  onChange={(val) => updateField('allFilterLabel', val)}
                  placeholder="All Services"
                />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#15172A]">
                      Category Tabs ({categories.length}/12)
                    </span>
                    {categories.length < 12 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateField('categories', [
                            ...categories,
                            `Category ${categories.length + 1}`,
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Category</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {categories.map((cat, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={cat}
                          onChange={(e) => {
                            const next = [...categories]
                            next[idx] = e.target.value
                            updateField('categories', next)
                          }}
                          className="flex-1 rounded-xl border border-[#DCDFF7] bg-white px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0]"
                        />
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            updateField('categories', moveItem(categories, idx, -1))
                          }
                          className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() =>
                            updateField('categories', moveItem(categories, idx, 1))
                          }
                          className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              'categories',
                              categories.filter((_, i) => i !== idx)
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

              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold">Default Card Footer &amp; CTA Button</h3>
                  <p className="text-xs text-[#5e668c]">
                    Default button text, link, and timeline visibility across all service cards.
                  </p>
                </div>

                <div className="flex flex-wrap gap-5">
                  <ToggleField
                    label="Show Timeline"
                    checked={config.showTimeline}
                    onChange={(val) => updateField('showTimeline', val)}
                  />
                  <ToggleField
                    label="Show CTA Button"
                    checked={config.showCardButton}
                    onChange={(val) => updateField('showCardButton', val)}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Default Button Name"
                    value={config.cardButtonLabel}
                    onChange={(val) => updateField('cardButtonLabel', val)}
                    placeholder="Get a Quote"
                  />
                  <LinkInputField
                    label="Default Button Link (href)"
                    value={config.cardButtonHref}
                    onChange={(val) => updateField('cardButtonHref', val)}
                    placeholder="/#contact"
                    allowEmpty
                    emptyLabel="Use callback only"
                  />
                </div>

                <InputField
                  label="Empty State Message"
                  value={config.emptyStateText}
                  onChange={(val) => updateField('emptyStateText', val)}
                  placeholder="No services configured in this category yet."
                />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCDFF7] bg-white/90 px-4 py-3">
                  <div className="text-xs text-[#4a5173]">
                    Edit individual service cards, highlights, stack chips, icons, and links.
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Edit {services.length} Service Cards</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">Service Cards ({services.length}/24)</h3>
              <p className="text-xs text-[#5e668c]">
                Add, reorder, or customize every service card on the /services page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {services.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = services.some((_, i) => !expandedCards[i])
                    const next = {}
                    services.forEach((_, i) => {
                      next[i] = anyClosed
                    })
                    setExpandedCards(next)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
                >
                  <span>
                    {services.some((_, i) => !expandedCards[i])
                      ? 'Expand All'
                      : 'Collapse All'}
                  </span>
                </button>
              )}
              {services.length < 24 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = services.length + 1
                    const padded = nextIndex < 10 ? `0${nextIndex}` : `${nextIndex}`
                    const newService = {
                      id: `new-service-${nextIndex}`,
                      badge: `${padded} • SERVICE`,
                      badgeBg: '#e8ecff',
                      badgeTextColor: '#3a4ea8',
                      iconBg: '#e8ecff',
                      iconColor: '#4358b8',
                      iconName: 'LayoutTemplate',
                      category: categories[0] || 'Web & Full-Stack',
                      title: `New Service ${nextIndex}`,
                      description:
                        'Describe what this service delivers and the business outcome it creates.',
                      highlights: [
                        'Custom Strategy & UI',
                        'Fast Production Build',
                        'Ongoing Support',
                      ],
                      stack: ['React', 'Node.js', 'Cloud'],
                      timeline: '2–4 Weeks',
                      buttonLabel: '',
                      buttonHref: '',
                    }
                    updateField('services', [...services, newService])
                    setExpandedCards((prev) => ({
                      ...prev,
                      [services.length]: true,
                    }))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Service Card</span>
                </button>
              )}
            </div>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
              No service cards configured. Click &ldquo;Add Service Card&rdquo; above to add one.
            </div>
          ) : (
            <div className="space-y-3">
              {services.map((service, idx) => {
                const isExpanded = Boolean(expandedCards[idx])
                return (
                  <div
                    key={`${service.id || 'service'}-${idx}`}
                    className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl px-4 py-3 bg-white/80">
                      <button
                        type="button"
                        onClick={() => toggleCardExpanded(idx)}
                        className="flex items-center gap-3 text-left flex-1 min-w-[200px] cursor-pointer"
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{
                            backgroundColor: service.badgeBg || '#e8ecff',
                            color: service.badgeTextColor || '#3a4ea8',
                          }}
                        >
                          {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#15172A]">
                            {service.title || `Service ${idx + 1}`}
                          </div>
                          <div className="text-xs text-[#5e668c]">
                            {service.category || 'Uncategorized'} · {service.timeline || 'No timeline'}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move service up"
                          disabled={idx === 0}
                          onClick={() => {
                            updateField('services', moveItem(services, idx, -1))
                            setExpandedCards((prev) => ({
                              ...prev,
                              [idx - 1]: true,
                            }))
                          }}
                          className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 text-[#15172A] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move service down"
                          disabled={idx === services.length - 1}
                          onClick={() => {
                            updateField('services', moveItem(services, idx, 1))
                            setExpandedCards((prev) => ({
                              ...prev,
                              [idx + 1]: true,
                            }))
                          }}
                          className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 text-[#15172A] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete service"
                          onClick={() =>
                            updateField(
                              'services',
                              services.filter((_, i) => i !== idx)
                            )
                          }
                          className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCardExpanded(idx)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCDFF7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#15172A] cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#DCDFF7] p-4 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <InputField
                            label="Service Title"
                            value={service.title}
                            onChange={(val) => updateService(idx, { title: val })}
                          />
                          <InputField
                            label="Top Pill Badge"
                            value={service.badge}
                            onChange={(val) => updateService(idx, { badge: val })}
                            placeholder="01 • E-COMMERCE"
                          />
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                              Filter Category
                            </label>
                            <select
                              value={service.category || ''}
                              onChange={(e) =>
                                updateService(idx, { category: e.target.value })
                              }
                              className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                            >
                              {Array.from(
                                new Set([
                                  ...categories,
                                  ...(service.category ? [service.category] : []),
                                ])
                              ).map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                              Card Icon
                            </label>
                            <select
                              value={service.iconName || 'LayoutTemplate'}
                              onChange={(e) =>
                                updateService(idx, { iconName: e.target.value })
                              }
                              className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                            >
                              {ICON_OPTIONS.map((icon) => (
                                <option key={icon} value={icon}>
                                  {icon}
                                </option>
                              ))}
                            </select>
                          </div>
                          <InputField
                            label="Estimated Timeline"
                            value={service.timeline}
                            onChange={(val) => updateService(idx, { timeline: val })}
                            placeholder="2–4 Weeks"
                          />
                          <InputField
                            label="Service ID (Slug)"
                            value={service.id}
                            onChange={(val) => updateService(idx, { id: val })}
                          />
                        </div>

                        <TextAreaField
                          label="Description"
                          rows={2}
                          value={service.description}
                          onChange={(val) => updateService(idx, { description: val })}
                        />

                        <div className="grid gap-4 lg:grid-cols-2">
                          <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                                Checklist Highlights ({(service.highlights || []).length}/10)
                              </span>
                              {(service.highlights?.length || 0) < 10 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateService(idx, {
                                      highlights: [
                                        ...(service.highlights || []),
                                        'New Feature',
                                      ],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add</span>
                                </button>
                              )}
                            </div>

                            <div className="space-y-2">
                              {(service.highlights || []).map((item, hIdx) => (
                                <div key={hIdx} className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={item}
                                    onChange={(e) => {
                                      const next = [...(service.highlights || [])]
                                      next[hIdx] = e.target.value
                                      updateService(idx, { highlights: next })
                                    }}
                                    className="flex-1 rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateService(idx, {
                                        highlights: (service.highlights || []).filter(
                                          (_, i) => i !== hIdx
                                        ),
                                      })
                                    }
                                    className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                                Tech Stack Chips ({(service.stack || []).length}/10)
                              </span>
                              {(service.stack?.length || 0) < 10 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateService(idx, {
                                      stack: [...(service.stack || []), 'Next.js'],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-2.5 py-1 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add</span>
                                </button>
                              )}
                            </div>

                            <div className="space-y-2">
                              {(service.stack || []).map((tech, sIdx) => (
                                <div key={sIdx} className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={tech}
                                    onChange={(e) => {
                                      const next = [...(service.stack || [])]
                                      next[sIdx] = e.target.value
                                      updateService(idx, { stack: next })
                                    }}
                                    className="flex-1 rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateService(idx, {
                                        stack: (service.stack || []).filter(
                                          (_, i) => i !== sIdx
                                        ),
                                      })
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

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              Card Button Override &amp; Badge/Icon Colors
                            </h4>
                            <p className="text-[11px] text-[#5e668c]">
                              Leave button name or link blank to inherit the default from Banner, Filters &amp; CTA.
                            </p>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <InputField
                              label="Button Name"
                              value={service.buttonLabel}
                              onChange={(val) =>
                                updateService(idx, { buttonLabel: val })
                              }
                              placeholder={config.cardButtonLabel || 'Get a Quote'}
                            />
                            <LinkInputField
                              label="Button Link (href)"
                              value={service.buttonHref}
                              onChange={(val) =>
                                updateService(idx, { buttonHref: val })
                              }
                              placeholder={config.cardButtonHref || '/#contact'}
                              allowEmpty
                              emptyLabel="Inherit default Card Button link"
                            />
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1">
                            <ColorField
                              label="Badge Background"
                              value={service.badgeBg}
                              onChange={(val) =>
                                updateService(idx, { badgeBg: val })
                              }
                              fallback="#fcece6"
                            />
                            <ColorField
                              label="Badge Text"
                              value={service.badgeTextColor}
                              onChange={(val) =>
                                updateService(idx, { badgeTextColor: val })
                              }
                              fallback="#b4532a"
                            />
                            <ColorField
                              label="Icon Tile Background"
                              value={service.iconBg}
                              onChange={(val) =>
                                updateService(idx, { iconBg: val })
                              }
                              fallback="#fcece6"
                            />
                            <ColorField
                              label="Icon Color"
                              value={service.iconColor}
                              onChange={(val) =>
                                updateService(idx, { iconColor: val })
                              }
                              fallback="#c25e34"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'theme' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Page &amp; Card Colors</h3>
              <p className="text-xs text-[#5e668c]">
                Customize the Services Page background, text, card surface, and button hover colors.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ColorField
                label="Page Background"
                value={config.pageBackgroundColor}
                onChange={(val) => updateField('pageBackgroundColor', val)}
                fallback="#fafbfe"
              />
              <ColorField
                label="Card Background"
                value={config.cardBackgroundColor}
                onChange={(val) => updateField('cardBackgroundColor', val)}
                fallback="#ffffff"
              />
              <ColorField
                label="Heading Color"
                value={config.headingColor}
                onChange={(val) => updateField('headingColor', val)}
                fallback="#111329"
              />
              <ColorField
                label="Body / Description Color"
                value={config.subheadingColor}
                onChange={(val) => updateField('subheadingColor', val)}
                fallback="#4a4f6d"
              />
              <ColorField
                label="Primary Text Color"
                value={config.textColor}
                onChange={(val) => updateField('textColor', val)}
                fallback="#16162c"
              />
              <ColorField
                label="Button Hover Background"
                value={config.buttonHoverBgColor}
                onChange={(val) => updateField('buttonHoverBgColor', val)}
                fallback="#16162c"
              />
              <ColorField
                label="Button Hover Text"
                value={config.buttonHoverTextColor}
                onChange={(val) => updateField('buttonHoverTextColor', val)}
                fallback="#ffffff"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Top Banner Gradient</h3>
              <p className="text-xs text-[#5e668c]">
                Three-stop gradient used on the top header banner of /services.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <ColorField
                label="Banner Start"
                value={config.bannerBgStart}
                onChange={(val) => updateField('bannerBgStart', val)}
                fallback="#e7eefe"
              />
              <ColorField
                label="Banner Middle"
                value={config.bannerBgMid}
                onChange={(val) => updateField('bannerBgMid', val)}
                fallback="#f1f2fc"
              />
              <ColorField
                label="Banner End"
                value={config.bannerBgEnd}
                onChange={(val) => updateField('bannerBgEnd', val)}
                fallback="#fbe6db"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
