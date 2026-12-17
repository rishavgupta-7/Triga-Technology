import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react'
import {
  getAdminFourthSection,
  resetAdminFourthSection,
  saveAdminFourthSection,
} from './api'
import { DEFAULT_FOURTH_SECTION } from '../Ui/Fourth-section'

const TABS = [
  { id: 'overview', label: 'Headings & Controls' },
  { id: 'testimonials', label: '3D Testimonial Cards' },
  { id: 'theme', label: 'Colors & Visuals' },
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

export default function FourthSectionEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedItems, setExpandedItems] = useState({ 0: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminFourthSection()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_FOURTH_SECTION)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load fourth-section configuration.')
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

  const updateTestimonial = (index, updater) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.testimonials || [])]
      const current = next[index]
      if (!current) return prev
      next[index] =
        typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      return { ...prev, testimonials: next }
    })
  }

  const toggleExpanded = (index) => {
    setExpandedItems((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminFourthSection(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Fourth section changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save fourth-section configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminFourthSection()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Fourth section reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset fourth-section configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading fourth-section configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Fourth Section Editor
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
              setConfig(DEFAULT_FOURTH_SECTION)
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

  const testimonials = config.testimonials || []

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">Fourth Section Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Edit the Client Stories headings, controls, 3D testimonial cards, and section colors.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/#testimonials"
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
            <span>{saving ? 'Saving...' : 'Save Fourth Section'}</span>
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
                  <h3 className="text-sm font-bold">Top Bar &amp; Helper Pill</h3>
                  <p className="text-xs text-[#5e668c]">
                    Top section label and drag hint rendered above the heading.
                  </p>
                </div>
                <ToggleField
                  label="Show Top Bar"
                  checked={config.showTopBar}
                  onChange={(val) => updateField('showTopBar', val)}
                />
              </div>

              <InputField
                label="Section Heading (Top Left)"
                value={config.eyebrow}
                onChange={(val) => updateField('eyebrow', val)}
                placeholder="Client Stories"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#15172A]">
                    Top-Right Helper Pill
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showTopBarHint}
                    onChange={(val) => updateField('showTopBarHint', val)}
                  />
                </div>
                <InputField
                  label="Helper Pill Text"
                  value={config.topBarHint}
                  onChange={(val) => updateField('topBarHint', val)}
                  placeholder="Drag or click side cards to read client stories"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Main Headline &amp; Subheading</h3>
                  <p className="text-xs text-[#5e668c]">
                    Centered title and subtitle above the 3D testimonial carousel.
                  </p>
                </div>
                <ToggleField
                  label="Show Header"
                  checked={config.showHeader}
                  onChange={(val) => updateField('showHeader', val)}
                />
              </div>

              <InputField
                label="Main Heading"
                value={config.heading}
                onChange={(val) => updateField('heading', val)}
                placeholder="Trusted by Growing Brands"
              />

              <TextAreaField
                label="Subheading"
                rows={3}
                value={config.subheading}
                onChange={(val) => updateField('subheading', val)}
                placeholder="Drag, click, or cycle through the 3D cards to hear how founders and teams scale with Triga Technology."
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Card Stamp &amp; Carousel Controls</h3>
              <p className="text-xs text-[#5e668c]">
                Customize the footer badge painted onto each 3D card and the bottom navigation controls.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="3D Card Verified Stamp Text"
                value={config.verifiedBadgeText}
                onChange={(val) => updateField('verifiedBadgeText', val)}
                placeholder="VERIFIED CLIENT • TRIGA"
                hint="Rendered in the bottom-right corner of every 3D card."
              />
              <InputField
                label="Empty State Message"
                value={config.emptyStateText}
                onChange={(val) => updateField('emptyStateText', val)}
                placeholder="Add at least one testimonial to display client stories."
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <ToggleField
                label="Show Prev/Next Arrows & Dots"
                checked={config.showControls}
                onChange={(val) => updateField('showControls', val)}
              />
              <ToggleField
                label="Show Bottom Active Client Pill"
                checked={config.showActiveSummary}
                onChange={(val) => updateField('showActiveSummary', val)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCDFF7] bg-white/90 px-4 py-3">
              <div className="text-xs text-[#4a5173]">
                Want to edit client quotes, names, roles, ratings, or card accent colors?
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('testimonials')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                <span>Edit {testimonials.length} Testimonials</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'testimonials' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">
                3D Testimonial Cards ({testimonials.length}/20)
              </h3>
              <p className="text-xs text-[#5e668c]">
                Add, reorder, or edit each client quote, rating, project tag, and card accent color.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {testimonials.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = testimonials.some((_, i) => !expandedItems[i])
                    const next = {}
                    testimonials.forEach((_, i) => {
                      next[i] = anyClosed
                    })
                    setExpandedItems(next)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
                >
                  <span>
                    {testimonials.some((_, i) => !expandedItems[i])
                      ? 'Expand All'
                      : 'Collapse All'}
                  </span>
                </button>
              )}
              {testimonials.length < 20 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = testimonials.length + 1
                    const newItem = {
                      id: `client-story-${nextIndex}`,
                      quote:
                        'Working with Triga Technology elevated our digital presence with fast performance and thoughtful UI.',
                      clientName: `Client Name ${nextIndex}`,
                      role: 'Founder',
                      company: 'Brand Studio',
                      projectTag: 'Custom Web App',
                      rating: 5,
                      accentColor: '#f49f77',
                    }
                    updateField('testimonials', [...testimonials, newItem])
                    setExpandedItems((prev) => ({
                      ...prev,
                      [testimonials.length]: true,
                    }))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Testimonial</span>
                </button>
              )}
            </div>
          </div>

          {testimonials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
              No testimonials configured. Click &ldquo;Add Testimonial&rdquo; above to add one.
            </div>
          ) : (
            <div className="space-y-3">
              {testimonials.map((item, idx) => {
                const isExpanded = Boolean(expandedItems[idx])
                return (
                  <div
                    key={`${item.id || 'testimonial'}-${idx}`}
                    className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white/80">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(idx)}
                        className="flex items-center gap-3 text-left flex-1 min-w-[200px] cursor-pointer"
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                          style={{
                            backgroundColor: item.accentColor || '#f49f77',
                          }}
                        >
                          {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#15172A]">
                            {item.clientName || `Client ${idx + 1}`}
                            {item.company ? ` — ${item.company}` : ''}
                          </div>
                          <div className="text-xs text-[#5e668c]">
                            {item.projectTag || 'Client Project'} · {item.rating ?? 5} Stars
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move testimonial up"
                          disabled={idx === 0}
                          onClick={() => {
                            updateField('testimonials', moveItem(testimonials, idx, -1))
                            setExpandedItems((prev) => ({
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
                          aria-label="Move testimonial down"
                          disabled={idx === testimonials.length - 1}
                          onClick={() => {
                            updateField('testimonials', moveItem(testimonials, idx, 1))
                            setExpandedItems((prev) => ({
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
                          aria-label="Delete testimonial"
                          onClick={() =>
                            updateField(
                              'testimonials',
                              testimonials.filter((_, i) => i !== idx)
                            )
                          }
                          className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleExpanded(idx)}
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
                      <div className="border-t border-[#DCDFF7] p-4 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <InputField
                            label="Client Name"
                            value={item.clientName}
                            onChange={(val) =>
                              updateTestimonial(idx, { clientName: val })
                            }
                            placeholder="Rohan Shrestha"
                          />
                          <InputField
                            label="Role / Title"
                            value={item.role}
                            onChange={(val) => updateTestimonial(idx, { role: val })}
                            placeholder="Founder"
                          />
                          <InputField
                            label="Company"
                            value={item.company}
                            onChange={(val) =>
                              updateTestimonial(idx, { company: val })
                            }
                            placeholder="HimalayanNuts"
                          />
                          <InputField
                            label="Project Category Pill"
                            value={item.projectTag}
                            onChange={(val) =>
                              updateTestimonial(idx, { projectTag: val })
                            }
                            placeholder="E-Commerce Development"
                          />
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                              Star Rating (1–5)
                            </label>
                            <select
                              value={item.rating ?? 5}
                              onChange={(e) =>
                                updateTestimonial(idx, {
                                  rating: Number(e.target.value),
                                })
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
                          <ColorField
                            label="Card Accent Color"
                            value={item.accentColor}
                            onChange={(val) =>
                              updateTestimonial(idx, { accentColor: val })
                            }
                            fallback="#f49f77"
                          />
                        </div>

                        <TextAreaField
                          label="Client Quote"
                          rows={3}
                          value={item.quote}
                          onChange={(val) => updateTestimonial(idx, { quote: val })}
                          hint="Recommended 1–3 sentences so it fits cleanly inside the 3D card face."
                        />

                        <InputField
                          label="Testimonial ID (Slug)"
                          value={item.id}
                          onChange={(val) => updateTestimonial(idx, { id: val })}
                          placeholder="himalayannuts"
                        />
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
              <h3 className="text-sm font-bold">Section &amp; 3D Card Colors</h3>
              <p className="text-xs text-[#5e668c]">
                Adjust background, text, icon, star, and 3D card frame colors.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ColorField
                label="Section Background"
                value={config.backgroundColor}
                onChange={(val) => updateField('backgroundColor', val)}
                fallback="#eef3ff"
              />
              <ColorField
                label="Heading &amp; Text Color"
                value={config.textColor}
                onChange={(val) => updateField('textColor', val)}
                fallback="#16162c"
              />
              <ColorField
                label="Subheading Color"
                value={config.subheadingColor}
                onChange={(val) => updateField('subheadingColor', val)}
                fallback="#3a3d56"
              />
              <ColorField
                label="Top Quote Icon Color"
                value={config.accentColor}
                onChange={(val) => updateField('accentColor', val)}
                fallback="#f49f77"
              />
              <ColorField
                label="Card Star Color"
                value={config.starColor}
                onChange={(val) => updateField('starColor', val)}
                fallback="#f49f77"
              />
              <ColorField
                label="Card Stamp Color"
                value={config.badgeColor}
                onChange={(val) => updateField('badgeColor', val)}
                fallback="#6382ff"
              />
              <ColorField
                label="3D Card Edge Color"
                value={config.cardSideColor}
                onChange={(val) => updateField('cardSideColor', val)}
                fallback="#dce5ff"
              />
              <ColorField
                label="3D Card Back Color"
                value={config.cardBackColor}
                onChange={(val) => updateField('cardBackColor', val)}
                fallback="#181931"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Visual Effects</h3>
              <p className="text-xs text-[#5e668c]">
                Control the animated pastel wave background behind the 3D testimonials stage.
              </p>
            </div>

            <div className="pt-1">
              <ToggleField
                label="Show Pastel Wave Background"
                checked={config.showBackgroundWave}
                onChange={(val) => updateField('showBackgroundWave', val)}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
