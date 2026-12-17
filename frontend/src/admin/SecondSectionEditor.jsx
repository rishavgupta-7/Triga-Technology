import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
  getAdminSecondSection,
  resetAdminSecondSection,
  saveAdminSecondSection,
} from './api'
import LinkInputField from './LinkField'
import { DEFAULT_SECOND_SECTION } from '../Ui/Second-section'

const TABS = [
  { id: 'overview', label: 'Text, Buttons & Links' },
  { id: 'services', label: 'Service Folios & Deliverables' },
  { id: 'book-theme', label: '3D Book Labels & Colors' },
]

function moveItem(list, index, direction) {
  const next = [...list]
  const target = index + direction
  if (target < 0 || target >= next.length) return list
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

function rgbTripletToHex(value, fallback = '#f7c5ae') {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (/^#([0-9a-f]{6})$/i.test(trimmed)) return trimmed
  if (/^#([0-9a-f]{3})$/i.test(trimmed)) {
    const h = trimmed.slice(1)
    return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`
  }
  const parts = trimmed.split(',').map((p) => Number(p.trim()))
  if (
    parts.length === 3 &&
    parts.every((n) => Number.isFinite(n) && n >= 0 && n <= 255)
  ) {
    return (
      '#' +
      parts
        .map((n) => Math.round(n).toString(16).padStart(2, '0'))
        .join('')
    )
  }
  return fallback
}

function hexToRgbTriplet(hex) {
  if (typeof hex !== 'string') return '247, 197, 174'
  let clean = hex.trim().replace('#', '')
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (!/^[0-9a-f]{6}$/i.test(clean)) return '247, 197, 174'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `${r}, ${g}, ${b}`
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

function ColorField({ label, value, onChange, fallback = '#141a32' }) {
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

export default function SecondSectionEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedServices, setExpandedServices] = useState({ 0: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminSecondSection()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_SECOND_SECTION)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load second-section configuration.')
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

  const updateThemeColor = (key, value) => {
    setStatusMessage('')
    setConfig((prev) => ({
      ...prev,
      themeColors: {
        ...(prev.themeColors || DEFAULT_SECOND_SECTION.themeColors),
        [key]: value,
      },
    }))
  }

  const updateService = (index, updater) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.services || [])]
      const current = next[index]
      if (!current) return prev
      next[index] = typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      return { ...prev, services: next }
    })
  }

  const toggleServiceExpanded = (index) => {
    setExpandedServices((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const handleServiceCoverUpload = (index, event) => {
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
      setError('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG cover image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Cover image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        updateService(index, { coverURL: reader.result })
      }
    }
    reader.onerror = () => {
      setError('Could not read the selected cover image file.')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminSecondSection(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Second section changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save second-section configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminSecondSection()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Second section reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset second-section configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading second-section configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Second Section Editor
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
              setConfig(DEFAULT_SECOND_SECTION)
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
  const theme = config.themeColors || DEFAULT_SECOND_SECTION.themeColors

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">Second Section Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Edit every heading, text, button name &amp; link, and all 3D service folios.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Site</span>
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
            <span>{saving ? 'Saving...' : 'Save Second Section'}</span>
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
          {/* Section Text & Headings */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Top Bar &amp; Navigation Hint</h3>
                  <p className="text-xs text-[#5e668c]">
                    Heading and helper pill displayed above the 3D service books.
                  </p>
                </div>
                <ToggleField
                  label="Show Top Bar"
                  checked={config.showNav}
                  onChange={(val) => updateField('showNav', val)}
                />
              </div>

              <InputField
                label="Section Heading (Top Left)"
                value={config.navTitle}
                onChange={(val) => updateField('navTitle', val)}
                placeholder="What We Build"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#15172A]">
                    Top-Right Helper Pill
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showNavHint}
                    onChange={(val) => updateField('showNavHint', val)}
                  />
                </div>
                <InputField
                  label="Helper Pill Text"
                  value={config.navHint}
                  onChange={(val) => updateField('navHint', val)}
                  placeholder="Drag to slide · Click any service folio to inspect deliverables"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <h3 className="text-sm font-bold">Showcase Typography &amp; Behaviour</h3>

              <InputField
                label="Large Background Word"
                value={config.heroTitle}
                onChange={(val) => updateField('heroTitle', val)}
                placeholder="Services"
                hint="Giant background word rendered behind the 3D service folios."
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Hover Slip Button Name"
                  value={config.exploreButtonLabel}
                  onChange={(val) => updateField('exploreButtonLabel', val)}
                  placeholder="Explore"
                  hint="Tag shown when hovering a book."
                />
                <InputField
                  label="Timeline Prefix (Detail View)"
                  value={config.timelinePrefix}
                  onChange={(val) => updateField('timelinePrefix', val)}
                  placeholder="Est."
                  hint="Prefix before e.g. '2–4 Weeks'."
                />
              </div>

              <InputField
                label="Empty State Message"
                value={config.emptyStateText}
                onChange={(val) => updateField('emptyStateText', val)}
                placeholder="Add at least one service to display the showcase."
              />

              <div className="flex flex-wrap gap-5 pt-1">
                <ToggleField
                  label="Enable Detail Panel on Click"
                  checked={config.showDetailPanel}
                  onChange={(val) => updateField('showDetailPanel', val)}
                />
                <ToggleField
                  label="Enable Carousel Arrows & Swipe"
                  checked={config.showCarousel}
                  onChange={(val) => updateField('showCarousel', val)}
                />
              </div>
            </div>
          </div>

          {/* Detail Panel Buttons & Links */}
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold">
                  Detail View Action Buttons &amp; Links
                </h3>
                <p className="text-xs text-[#5e668c]">
                  Edit the button names and links shown when a visitor clicks any service book.
                </p>
              </div>

              {/* Live Button Bar Preview */}
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#1a2140] px-3 py-2 shadow-sm">
                {config.showPrimaryButton && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
                    style={{
                      backgroundColor: theme.pink || '#f49f77',
                      color: theme.navy || '#141a32',
                    }}
                  >
                    <span>{config.primaryButtonLabel || 'Get a Quote'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                )}
                {config.showSecondaryButton && (
                  <span
                    className="inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: theme.cream || '#fdfbf4',
                      color: theme.navy || '#141a32',
                    }}
                  >
                    {config.secondaryButtonLabel || 'View Work'}
                  </span>
                )}
                {config.showCloseActionButton && (
                  <span
                    className="inline-flex items-center rounded-full bg-[#242c50] px-3.5 py-1.5 text-xs font-semibold"
                    style={{ color: theme.lav || '#c9d0ee' }}
                  >
                    {config.closeActionButtonLabel || 'All Services'}
                  </span>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                    Primary Button (Coral)
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showPrimaryButton}
                    onChange={(val) => updateField('showPrimaryButton', val)}
                  />
                </div>
                <InputField
                  label="Button Name"
                  value={config.primaryButtonLabel}
                  onChange={(val) => updateField('primaryButtonLabel', val)}
                  placeholder="Get a Quote"
                />
                <LinkInputField
                  label="Button Link (href)"
                  value={config.primaryButtonHref}
                  onChange={(val) => updateField('primaryButtonHref', val)}
                  placeholder="#contact or https://..."
                  hint="Supports #anchor, /path, https://..., mailto:, or tel:."
                />
              </div>

              <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                    Secondary Button (Cream)
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showSecondaryButton}
                    onChange={(val) => updateField('showSecondaryButton', val)}
                  />
                </div>
                <InputField
                  label="Button Name"
                  value={config.secondaryButtonLabel}
                  onChange={(val) => updateField('secondaryButtonLabel', val)}
                  placeholder="View Work"
                />
                <LinkInputField
                  label="Button Link (href)"
                  value={config.secondaryButtonHref}
                  onChange={(val) => updateField('secondaryButtonHref', val)}
                  placeholder="#work or https://..."
                  hint="Can also be customized per service in Service Folios."
                />
              </div>

              <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                    Third Button (Return / Link)
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showCloseActionButton}
                    onChange={(val) => updateField('showCloseActionButton', val)}
                  />
                </div>
                <InputField
                  label="Button Name"
                  value={config.closeActionButtonLabel}
                  onChange={(val) => updateField('closeActionButtonLabel', val)}
                  placeholder="All Services"
                />
                <LinkInputField
                  label="Optional Link (href)"
                  value={config.closeActionButtonHref}
                  onChange={(val) => updateField('closeActionButtonHref', val)}
                  placeholder="Leave blank to return to services"
                  hint="Closes the detail view and navigates if a link is set."
                  allowEmpty
                  emptyLabel="Leave blank (Return to services)"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCDFF7] bg-white/90 px-4 py-3">
              <div className="text-xs text-[#4a5173]">
                Want to edit individual service titles, descriptions, deliverables, or per-service button links?
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Edit {services.length} Service Folios</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">Service Folios ({services.length}/20)</h3>
              <p className="text-xs text-[#5e668c]">
                Edit each 3D service book&apos;s title, tagline, description, deliverables, colors, and per-service button names &amp; links.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {services.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = services.some((_, i) => !expandedServices[i])
                    const next = {}
                    services.forEach((_, i) => {
                      next[i] = anyClosed
                    })
                    setExpandedServices(next)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
                >
                  <span>
                    {services.some((_, i) => !expandedServices[i])
                      ? 'Expand All'
                      : 'Collapse All'}
                  </span>
                </button>
              )}
              {services.length < 20 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = services.length + 1
                    const newService = {
                      id: `new-service-${nextIndex}`,
                      title: `New Service ${nextIndex}`,
                      tagline: 'Custom Digital Solutions',
                      timeline: '2–4 Weeks',
                      rating: 5,
                      stackLabel: 'React • Node.js • Cloud',
                      desc: 'Describe what this service delivers and how it helps your clients grow.',
                      edge: '#e4e8fa',
                      backBg: '#181f3c',
                      backInk: '247, 197, 174',
                      spineBg: '#181f3c',
                      spineInk: '#f7c5ae',
                      coverGlyph: '★',
                      coverURL: '',
                      primaryButtonLabel: '',
                      primaryButtonHref: '',
                      secondaryButtonLabel: '',
                      secondaryButtonHref: '',
                      closeActionButtonLabel: '',
                      closeActionButtonHref: '',
                      deliverables: [
                        'Discovery & Strategy',
                        'Custom UI/UX Design',
                        'Full-Stack Development',
                        'QA & Launch Support',
                      ],
                    }
                    updateField('services', [...services, newService])
                    setExpandedServices((prev) => ({
                      ...prev,
                      [services.length]: true,
                    }))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Service Folio</span>
                </button>
              )}
            </div>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
              No services configured. Click &ldquo;Add Service Folio&rdquo; above to add one.
            </div>
          ) : (
            <div className="space-y-3">
              {services.map((service, idx) => {
                const isExpanded = Boolean(expandedServices[idx])
                return (
                  <div
                    key={`${service.id || 'service'}-${idx}`}
                    className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl px-4 py-3 bg-white/80">
                      <button
                        type="button"
                        onClick={() => toggleServiceExpanded(idx)}
                        className="flex items-center gap-3 text-left flex-1 min-w-[200px] cursor-pointer"
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{
                            backgroundColor: service.spineBg || '#181f3c',
                            color: service.spineInk || '#f7c5ae',
                          }}
                        >
                          0{idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#15172A]">
                            {service.title || `Service ${idx + 1}`}
                          </div>
                          <div className="text-xs text-[#5e668c]">
                            {service.tagline || 'No tagline'} · {service.timeline || 'No timeline'}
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
                            setExpandedServices((prev) => ({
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
                            setExpandedServices((prev) => ({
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
                          onClick={() => toggleServiceExpanded(idx)}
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
                            label="Tagline"
                            value={service.tagline}
                            onChange={(val) => updateService(idx, { tagline: val })}
                          />
                          <InputField
                            label="Service ID (Slug)"
                            value={service.id}
                            onChange={(val) => updateService(idx, { id: val })}
                          />
                          <InputField
                            label="Estimated Timeline"
                            value={service.timeline}
                            onChange={(val) => updateService(idx, { timeline: val })}
                            placeholder="2–4 Weeks"
                          />
                          <InputField
                            label="Tech Stack Label"
                            value={service.stackLabel}
                            onChange={(val) => updateService(idx, { stackLabel: val })}
                            placeholder="Shopify • MERN • Stripe"
                          />
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                              Star Rating (1–5)
                            </label>
                            <select
                              value={service.rating ?? 5}
                              onChange={(e) =>
                                updateService(idx, { rating: Number(e.target.value) })
                              }
                              className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                            >
                              {[5, 4, 3, 2, 1].map((r) => (
                                <option key={r} value={r}>
                                  {r} Stars
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <TextAreaField
                          label="Service Description"
                          rows={3}
                          value={service.desc}
                          onChange={(val) => updateService(idx, { desc: val })}
                        />

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              Per-Service Button Name &amp; Link Overrides (Optional)
                            </h4>
                            <p className="text-[11px] text-[#5e668c]">
                              Leave blank to use the default button names &amp; links from &ldquo;Text, Buttons &amp; Links&rdquo;.
                            </p>
                          </div>
                          <div className="grid gap-3 md:grid-cols-3">
                            <div className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF]/60 p-3 space-y-2.5">
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5e668c]">
                                Primary Button (Coral)
                              </span>
                              <InputField
                                label="Button Name"
                                value={service.primaryButtonLabel}
                                onChange={(val) =>
                                  updateService(idx, { primaryButtonLabel: val })
                                }
                                placeholder={config.primaryButtonLabel || 'Get a Quote'}
                              />
                              <LinkInputField
                                label="Button Link (href)"
                                value={service.primaryButtonHref}
                                onChange={(val) =>
                                  updateService(idx, { primaryButtonHref: val })
                                }
                                placeholder={config.primaryButtonHref || '#contact'}
                                allowEmpty
                                emptyLabel="Inherit default Primary Button link"
                              />
                            </div>
                            <div className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF]/60 p-3 space-y-2.5">
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5e668c]">
                                Secondary Button (Cream)
                              </span>
                              <InputField
                                label="Button Name"
                                value={service.secondaryButtonLabel}
                                onChange={(val) =>
                                  updateService(idx, { secondaryButtonLabel: val })
                                }
                                placeholder={config.secondaryButtonLabel || 'View Work'}
                              />
                              <LinkInputField
                                label="Button Link (href)"
                                value={service.secondaryButtonHref}
                                onChange={(val) =>
                                  updateService(idx, { secondaryButtonHref: val })
                                }
                                placeholder={config.secondaryButtonHref || '#work'}
                                allowEmpty
                                emptyLabel="Inherit default Secondary Button link"
                              />
                            </div>
                            <div className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF]/60 p-3 space-y-2.5">
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5e668c]">
                                Third Button (Return / Link)
                              </span>
                              <InputField
                                label="Button Name"
                                value={service.closeActionButtonLabel}
                                onChange={(val) =>
                                  updateService(idx, { closeActionButtonLabel: val })
                                }
                                placeholder={config.closeActionButtonLabel || 'All Services'}
                              />
                              <LinkInputField
                                label="Button Link (href)"
                                value={service.closeActionButtonHref}
                                onChange={(val) =>
                                  updateService(idx, { closeActionButtonHref: val })
                                }
                                placeholder={config.closeActionButtonHref || 'Leave blank to close detail view'}
                                allowEmpty
                                emptyLabel="Inherit default / Close detail view"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                                Inside 3D Book Deliverables ({(service.deliverables || []).length}/12)
                              </h4>
                              <p className="text-[11px] text-[#5e668c]">
                                Printed onto the open 3D book page when this service is clicked.
                              </p>
                            </div>
                            {(service.deliverables?.length || 0) < 12 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateService(idx, {
                                    deliverables: [
                                      ...(service.deliverables || []),
                                      'New Deliverable',
                                    ],
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[#BDCEF6] px-3 py-1.5 text-xs font-bold text-[#15172A] hover:bg-[#97B9F0] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Add Deliverable</span>
                              </button>
                            )}
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            {(service.deliverables || []).map((deliv, dIdx) => (
                              <div key={dIdx} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={deliv}
                                  onChange={(e) => {
                                    const next = [...(service.deliverables || [])]
                                    next[dIdx] = e.target.value
                                    updateService(idx, { deliverables: next })
                                  }}
                                  className="flex-1 rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                                />
                                <button
                                  type="button"
                                  disabled={dIdx === 0}
                                  onClick={() =>
                                    updateService(idx, {
                                      deliverables: moveItem(
                                        service.deliverables || [],
                                        dIdx,
                                        -1
                                      ),
                                    })
                                  }
                                  className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    dIdx === (service.deliverables?.length || 1) - 1
                                  }
                                  onClick={() =>
                                    updateService(idx, {
                                      deliverables: moveItem(
                                        service.deliverables || [],
                                        dIdx,
                                        1
                                      ),
                                    })
                                  }
                                  className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateService(idx, {
                                      deliverables: (
                                        service.deliverables || []
                                      ).filter((_, i) => i !== dIdx),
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

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-4">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-[#5e668c]" />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              3D Folio Appearance &amp; Cover Image
                            </h4>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                            <InputField
                              label="Cover Badge Glyph"
                              value={service.coverGlyph}
                              onChange={(val) =>
                                updateService(idx, { coverGlyph: val })
                              }
                              placeholder="{ }"
                            />
                            <ColorField
                              label="Spine / Front Bg"
                              value={service.spineBg}
                              onChange={(val) =>
                                updateService(idx, { spineBg: val })
                              }
                              fallback="#181f3c"
                            />
                            <ColorField
                              label="Spine Text"
                              value={service.spineInk}
                              onChange={(val) =>
                                updateService(idx, { spineInk: val })
                              }
                              fallback="#f7c5ae"
                            />
                            <ColorField
                              label="Back Cover Bg"
                              value={service.backBg}
                              onChange={(val) =>
                                updateService(idx, { backBg: val })
                              }
                              fallback="#181f3c"
                            />
                            <ColorField
                              label="Back Accent"
                              value={rgbTripletToHex(service.backInk)}
                              onChange={(val) =>
                                updateService(idx, {
                                  backInk: hexToRgbTriplet(val),
                                })
                              }
                              fallback="#f7c5ae"
                            />
                            <ColorField
                              label="Book Edge"
                              value={service.edge}
                              onChange={(val) =>
                                updateService(idx, { edge: val })
                              }
                              fallback="#f4e6dc"
                            />
                          </div>

                          <div className="flex flex-wrap items-end gap-3">
                            <div className="flex-1 min-w-[240px]">
                              <InputField
                                label="Optional Custom Front Cover Image URL"
                                value={
                                  service.coverURL?.startsWith('data:')
                                    ? ''
                                    : service.coverURL
                                }
                                onChange={(val) =>
                                  updateService(idx, { coverURL: val })
                                }
                                placeholder="Leave blank for procedural 3D book cover"
                              />
                            </div>
                            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2.5 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Cover</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
                                onChange={(e) => handleServiceCoverUpload(idx, e)}
                                className="hidden"
                              />
                            </label>
                            {service.coverURL && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateService(idx, { coverURL: '' })
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-3 py-2.5 text-xs font-semibold text-[#7a2021] hover:bg-[#F8D3D2] cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Clear Cover</span>
                              </button>
                            )}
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

      {activeTab === 'book-theme' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">3D Book Texture Labels</h3>
              <p className="text-xs text-[#5e668c]">
                Customize every label painted onto the 3D book covers, spine, back, and deliverables page.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Cover Index Prefix"
                value={config.coverIndexPrefix}
                onChange={(val) => updateField('coverIndexPrefix', val)}
                placeholder="SERVICE"
                hint="Renders as 'SERVICE 01', 'SERVICE 02', etc."
              />
              <InputField
                label="Cover Top-Right Brand"
                value={config.coverBrandLabel}
                onChange={(val) => updateField('coverBrandLabel', val)}
                placeholder="TRIGA TECH"
              />
              <InputField
                label="Book Spine Brand Label"
                value={config.spineBrandLabel}
                onChange={(val) => updateField('spineBrandLabel', val)}
                placeholder="TRIGA TECHNOLOGY"
              />
              <InputField
                label="Back Cover Studio Label"
                value={config.backStudioLabel}
                onChange={(val) => updateField('backStudioLabel', val)}
                placeholder="TRIGA • STUDIO"
              />
              <InputField
                label="Inner Page Heading"
                value={config.deliverablesHeading}
                onChange={(val) => updateField('deliverablesHeading', val)}
                placeholder="DELIVERABLES"
              />
              <InputField
                label="Inner Page Phase Prefix"
                value={config.phasePrefix}
                onChange={(val) => updateField('phasePrefix', val)}
                placeholder="PHASE"
                hint="Renders as 'PHASE 1', 'PHASE 2', etc."
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Section Theme Colors</h3>
              <p className="text-xs text-[#5e668c]">
                Adjust colors used in the showcase hero &amp; dark detail view.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <ColorField
                label="Detail Bg (Navy)"
                value={theme.navy}
                onChange={(val) => updateThemeColor('navy', val)}
                fallback="#141a32"
              />
              <ColorField
                label="Accent (Coral)"
                value={theme.pink}
                onChange={(val) => updateThemeColor('pink', val)}
                fallback="#f49f77"
              />
              <ColorField
                label="Cream"
                value={theme.cream}
                onChange={(val) => updateThemeColor('cream', val)}
                fallback="#fdfbf4"
              />
              <ColorField
                label="Lavender Text"
                value={theme.lav}
                onChange={(val) => updateThemeColor('lav', val)}
                fallback="#c9d0ee"
              />
              <ColorField
                label="Periwinkle Tagline"
                value={theme.peri}
                onChange={(val) => updateThemeColor('peri', val)}
                fallback="#96a2de"
              />
              <ColorField
                label="Light Bg"
                value={theme.bgLight}
                onChange={(val) => updateThemeColor('bgLight', val)}
                fallback="#eef3ff"
              />
              <ColorField
                label="Light Foreground"
                value={theme.foregroundLight}
                onChange={(val) => updateThemeColor('foregroundLight', val)}
                fallback="#16162c"
              />
              <ColorField
                label="Dark Foreground"
                value={theme.foregroundDark}
                onChange={(val) => updateThemeColor('foregroundDark', val)}
                fallback="#fdfbf4"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
