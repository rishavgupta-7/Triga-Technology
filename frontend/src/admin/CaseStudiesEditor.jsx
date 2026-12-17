import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCode2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  getAdminCaseStudies,
  resetAdminCaseStudies,
  saveAdminCaseStudies,
} from './api'
import LinkInputField from './LinkField'
import { setCaseStudyNavigationItems } from './navigationTargets'
import { DEFAULT_CASE_STUDIES } from '../Ui/ProjectCaseStudyPage'

const TABS = [
  { id: 'pages', label: 'Project Case Study Pages' },
  { id: 'header-cta', label: 'Breadcrumb, Headings & CTA' },
  { id: 'theme', label: 'Colors & Gradients' },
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

function ColorField({ label, value, onChange, fallback = '#eef3ff' }) {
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

function ImageUploadField({ label, value, onChange, placeholder, onError }) {
  const handleFile = (event) => {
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
      onError?.('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      onError?.('Image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onError?.('')
        onChange(reader.result)
      }
    }
    reader.onerror = () => onError?.('Could not read the selected image file.')
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[200px]">
          <InputField
            label={label}
            value={value?.startsWith('data:') ? '' : value}
            onChange={onChange}
            placeholder={placeholder}
          />
        </div>
        <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3 py-2.5 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
            onChange={handleFile}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-2.5 py-2.5 text-xs font-semibold text-[#7a2021] hover:bg-[#F8D3D2] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>
      {value && (
        <div className="overflow-hidden rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] p-1.5">
          <img
            src={value}
            alt={label}
            className="h-28 w-full rounded-lg object-cover"
          />
        </div>
      )}
    </div>
  )
}

export default function CaseStudiesEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('pages')
  const [expandedPages, setExpandedPages] = useState({ 0: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminCaseStudies()
      .then((data) => {
        if (!active) return
        const nextConfig = data.config || DEFAULT_CASE_STUDIES
        setConfig(nextConfig)
        setCaseStudyNavigationItems(nextConfig.caseStudies || [])
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load case studies configuration.')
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
    setConfig((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'caseStudies') {
        setCaseStudyNavigationItems(value)
      }
      return next
    })
  }

  const updateCaseStudy = (index, updater) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.caseStudies || [])]
      const current = next[index]
      if (!current) return prev
      next[index] =
        typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      setCaseStudyNavigationItems(next)
      return { ...prev, caseStudies: next }
    })
  }

  const toggleExpanded = (index) => {
    setExpandedPages((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminCaseStudies(config)
      setConfig(data.config)
      setCaseStudyNavigationItems(data.config.caseStudies || [])
      setUpdatedAt(data.updatedAt)
      setStatusMessage(
        'Case study pages saved to PostgreSQL and updated in the link picker.'
      )
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save case studies configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminCaseStudies()
      setConfig(data.config)
      setCaseStudyNavigationItems(data.config.caseStudies || [])
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Case studies reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset case studies configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading project case study pages...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Case Studies Editor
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
              setConfig(DEFAULT_CASE_STUDIES)
              setCaseStudyNavigationItems(DEFAULT_CASE_STUDIES.caseStudies)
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

  const caseStudies = config.caseStudies || []
  const previewSlug = caseStudies[0]?.slug || 'nepalhotspot'

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">
            Project Case Studies Manager
          </h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Create and edit multiple project case study pages (<code className="font-mono">/projects/&lt;slug&gt;</code>) and link to them from any button in the admin panel.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/projects/${previewSlug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Page</span>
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
            <span>{saving ? 'Saving...' : 'Save Case Studies'}</span>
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

      {activeTab === 'pages' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">
                Case Study Pages ({caseStudies.length}/30)
              </h3>
              <p className="text-xs text-[#5e668c]">
                Each page gets its own route (<code className="font-mono">/projects/slug</code>) and automatically appears in every button link dropdown.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {caseStudies.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = caseStudies.some((_, i) => !expandedPages[i])
                    const next = {}
                    caseStudies.forEach((_, i) => {
                      next[i] = anyClosed
                    })
                    setExpandedPages(next)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
                >
                  <span>
                    {caseStudies.some((_, i) => !expandedPages[i])
                      ? 'Expand All'
                      : 'Collapse All'}
                  </span>
                </button>
              )}
              {caseStudies.length < 30 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = caseStudies.length + 1
                    const slug = `project-${nextIndex}`
                    const newPage = {
                      slug,
                      breadcrumbName: `Project ${nextIndex}`,
                      categoryTag: 'CASE STUDY • WEB PLATFORM',
                      title: `New Project Case Study ${nextIndex}`,
                      summary:
                        'Overview of the product vision, architecture, and business results delivered for the client.',
                      stack: ['React', 'Node.js', 'PostgreSQL'],
                      duration: '3 Weeks',
                      deliverable: 'Full-Stack Web App',
                      result: '2x Faster Performance',
                      challenge:
                        'Describe the core business and technical bottlenecks before the engagement.',
                      solution:
                        'Explain the architecture, UX decisions, and engineering execution.',
                      keyDeliverables: [
                        'Custom UI/UX & Responsive System',
                        'Full-Stack API & Database Integration',
                        'Performance & SEO Optimization',
                      ],
                      videoPoster:
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80',
                      videoUrl: '',
                      videoDuration: '02:30',
                      videoCaption: 'Project Walkthrough & Video Tour',
                      desktopImage:
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
                      desktopCaption: 'Desktop View',
                      mobileImage:
                        'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80',
                      mobileCaption: 'Mobile View',
                      showTestimonial: true,
                      testimonial: {
                        quote:
                          'Triga Technology delivered a fast, scalable product right on schedule.',
                        author: 'Client Name',
                        role: 'Founder',
                      },
                      headerCtaLabel: '',
                      headerCtaHref: '',
                      primaryCtaLabel: '',
                      primaryCtaHref: '',
                      secondaryCtaLabel: '',
                      secondaryCtaHref: '',
                    }
                    updateField('caseStudies', [...caseStudies, newPage])
                    setExpandedPages((prev) => ({
                      ...prev,
                      [caseStudies.length]: true,
                    }))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Case Study Page</span>
                </button>
              )}
            </div>
          </div>

          {caseStudies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
              No case study pages yet. Click &ldquo;Add Case Study Page&rdquo; above to create one.
            </div>
          ) : (
            <div className="space-y-3">
              {caseStudies.map((cs, idx) => {
                const isExpanded = Boolean(expandedPages[idx])
                const pageUrl = `/projects/${cs.slug || `project-${idx + 1}`}`
                return (
                  <div
                    key={`${cs.slug || 'cs'}-${idx}`}
                    className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl px-4 py-3 bg-white/80">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(idx)}
                        className="flex items-center gap-3 text-left flex-1 min-w-[200px] cursor-pointer"
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15172A] text-xs font-bold text-[#F0EEFD]">
                          <FileCode2 className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#15172A]">
                            {cs.title || `Case Study ${idx + 1}`}
                          </div>
                          <div className="text-xs text-[#5e668c]">
                            Route: <code className="font-mono text-[#2251a8]">{pageUrl}</code>
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={pageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCDFF7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Open</span>
                        </a>
                        <button
                          type="button"
                          aria-label="Move case study up"
                          disabled={idx === 0}
                          onClick={() => {
                            updateField('caseStudies', moveItem(caseStudies, idx, -1))
                            setExpandedPages((prev) => ({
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
                          aria-label="Move case study down"
                          disabled={idx === caseStudies.length - 1}
                          onClick={() => {
                            updateField('caseStudies', moveItem(caseStudies, idx, 1))
                            setExpandedPages((prev) => ({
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
                          aria-label="Delete case study"
                          onClick={() =>
                            updateField(
                              'caseStudies',
                              caseStudies.filter((_, i) => i !== idx)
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
                      <div className="border-t border-[#DCDFF7] p-4 space-y-5">
                        {/* Route & Identity */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <InputField
                            label="Page URL Slug"
                            value={cs.slug}
                            onChange={(val) => updateCaseStudy(idx, { slug: val })}
                            placeholder="nepalhotspot"
                            hint={`Live URL: /projects/${cs.slug || 'slug'}`}
                          />
                          <InputField
                            label="Breadcrumb Label"
                            value={cs.breadcrumbName}
                            onChange={(val) =>
                              updateCaseStudy(idx, { breadcrumbName: val })
                            }
                            placeholder="Nepalhotspot"
                          />
                          <InputField
                            label="Category Badge Tag"
                            value={cs.categoryTag}
                            onChange={(val) =>
                              updateCaseStudy(idx, { categoryTag: val })
                            }
                            placeholder="CASE STUDY • WEB & MOBILE PLATFORM"
                          />
                        </div>

                        <InputField
                          label="Case Study Title"
                          value={cs.title}
                          onChange={(val) => updateCaseStudy(idx, { title: val })}
                          placeholder="Nepalhotspot Website & Guide Platform"
                        />

                        <TextAreaField
                          label="Summary"
                          rows={2}
                          value={cs.summary}
                          onChange={(val) => updateCaseStudy(idx, { summary: val })}
                        />

                        {/* Metrics Strip */}
                        <div className="grid gap-4 sm:grid-cols-3">
                          <InputField
                            label="Duration"
                            value={cs.duration}
                            onChange={(val) => updateCaseStudy(idx, { duration: val })}
                            placeholder="4 Weeks"
                          />
                          <InputField
                            label="Deliverable"
                            value={cs.deliverable}
                            onChange={(val) =>
                              updateCaseStudy(idx, { deliverable: val })
                            }
                            placeholder="Full-Stack Web App"
                          />
                          <InputField
                            label="Result"
                            value={cs.result}
                            onChange={(val) => updateCaseStudy(idx, { result: val })}
                            placeholder="45% Faster Search, 80K+ Active Users"
                          />
                        </div>

                        {/* Challenge & Solution */}
                        <div className="grid gap-4 lg:grid-cols-2">
                          <TextAreaField
                            label={config.challengeHeading || 'The Challenge'}
                            rows={3}
                            value={cs.challenge}
                            onChange={(val) =>
                              updateCaseStudy(idx, { challenge: val })
                            }
                          />
                          <TextAreaField
                            label={config.solutionHeading || 'The Solution'}
                            rows={3}
                            value={cs.solution}
                            onChange={(val) =>
                              updateCaseStudy(idx, { solution: val })
                            }
                          />
                        </div>

                        {/* Tech Stack & Key Deliverables */}
                        <div className="grid gap-4 lg:grid-cols-2">
                          <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                                Tech Stack Chips ({(cs.stack || []).length}/12)
                              </span>
                              {(cs.stack?.length || 0) < 12 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCaseStudy(idx, {
                                      stack: [...(cs.stack || []), 'React'],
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
                              {(cs.stack || []).map((tech, sIdx) => (
                                <div key={sIdx} className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={tech}
                                    onChange={(e) => {
                                      const next = [...(cs.stack || [])]
                                      next[sIdx] = e.target.value
                                      updateCaseStudy(idx, { stack: next })
                                    }}
                                    className="flex-1 rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCaseStudy(idx, {
                                        stack: (cs.stack || []).filter(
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

                          <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                                {config.deliverablesHeading || 'Key Deliverables'} (
                                {(cs.keyDeliverables || []).length}/12)
                              </span>
                              {(cs.keyDeliverables?.length || 0) < 12 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCaseStudy(idx, {
                                      keyDeliverables: [
                                        ...(cs.keyDeliverables || []),
                                        'New Deliverable',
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
                              {(cs.keyDeliverables || []).map((deliv, dIdx) => (
                                <div key={dIdx} className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={deliv}
                                    onChange={(e) => {
                                      const next = [...(cs.keyDeliverables || [])]
                                      next[dIdx] = e.target.value
                                      updateCaseStudy(idx, {
                                        keyDeliverables: next,
                                      })
                                    }}
                                    className="flex-1 rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    disabled={dIdx === 0}
                                    onClick={() =>
                                      updateCaseStudy(idx, {
                                        keyDeliverables: moveItem(
                                          cs.keyDeliverables || [],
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
                                      dIdx === (cs.keyDeliverables?.length || 1) - 1
                                    }
                                    onClick={() =>
                                      updateCaseStudy(idx, {
                                        keyDeliverables: moveItem(
                                          cs.keyDeliverables || [],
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
                                      updateCaseStudy(idx, {
                                        keyDeliverables: (
                                          cs.keyDeliverables || []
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
                        </div>

                        {/* Video & Screenshots */}
                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                            Video Walkthrough &amp; Preview Screenshots
                          </h4>

                          <div className="grid gap-4 lg:grid-cols-3">
                            <InputField
                              label="Video File URL (MP4 / WebM)"
                              value={cs.videoUrl}
                              onChange={(val) =>
                                updateCaseStudy(idx, { videoUrl: val })
                              }
                              placeholder="Optional video URL"
                            />
                            <InputField
                              label="Video Duration Badge"
                              value={cs.videoDuration}
                              onChange={(val) =>
                                updateCaseStudy(idx, { videoDuration: val })
                              }
                              placeholder="03:14"
                            />
                            <InputField
                              label="Video Caption"
                              value={cs.videoCaption}
                              onChange={(val) =>
                                updateCaseStudy(idx, { videoCaption: val })
                              }
                              placeholder="Project Walkthrough & Video Tour"
                            />
                          </div>

                          <div className="grid gap-4 lg:grid-cols-3">
                            <ImageUploadField
                              label="Video Poster Image"
                              value={cs.videoPoster}
                              onChange={(val) =>
                                updateCaseStudy(idx, { videoPoster: val })
                              }
                              placeholder="https://... or upload"
                              onError={setError}
                            />
                            <div className="space-y-2">
                              <ImageUploadField
                                label="Desktop Preview Image"
                                value={cs.desktopImage}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { desktopImage: val })
                                }
                                placeholder="https://... or upload"
                                onError={setError}
                              />
                              <InputField
                                label="Desktop Caption"
                                value={cs.desktopCaption}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { desktopCaption: val })
                                }
                                placeholder="Desktop Map View"
                              />
                            </div>
                            <div className="space-y-2">
                              <ImageUploadField
                                label="Mobile Preview Image"
                                value={cs.mobileImage}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { mobileImage: val })
                                }
                                placeholder="https://... or upload"
                                onError={setError}
                              />
                              <InputField
                                label="Mobile Caption"
                                value={cs.mobileCaption}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { mobileCaption: val })
                                }
                                placeholder="Mobile-Responsive Guide UI"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Testimonial */}
                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              Client Testimonial Box
                            </h4>
                            <ToggleField
                              label="Visible"
                              checked={cs.showTestimonial !== false}
                              onChange={(val) =>
                                updateCaseStudy(idx, { showTestimonial: val })
                              }
                            />
                          </div>

                          <TextAreaField
                            label="Quote"
                            rows={2}
                            value={cs.testimonial?.quote}
                            onChange={(val) =>
                              updateCaseStudy(idx, {
                                testimonial: {
                                  ...(cs.testimonial || {}),
                                  quote: val,
                                },
                              })
                            }
                          />

                          <div className="grid gap-3 sm:grid-cols-2">
                            <InputField
                              label="Author"
                              value={cs.testimonial?.author}
                              onChange={(val) =>
                                updateCaseStudy(idx, {
                                  testimonial: {
                                    ...(cs.testimonial || {}),
                                    author: val,
                                  },
                                })
                              }
                              placeholder="Aarav Adhikari"
                            />
                            <InputField
                              label="Role &amp; Company"
                              value={cs.testimonial?.role}
                              onChange={(val) =>
                                updateCaseStudy(idx, {
                                  testimonial: {
                                    ...(cs.testimonial || {}),
                                    role: val,
                                  },
                                })
                              }
                              placeholder="Co-Founder, Nepalhotspot"
                            />
                          </div>
                        </div>

                        {/* Per-page CTA Button Overrides */}
                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              Per-Page CTA Button &amp; Link Overrides (Optional)
                            </h4>
                            <p className="text-[11px] text-[#5e668c]">
                              Leave blank to inherit the shared CTA buttons from &ldquo;Breadcrumb, Headings &amp; CTA&rdquo;.
                            </p>
                          </div>

                          <div className="grid gap-3 md:grid-cols-2">

                            <div className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF]/60 p-3 space-y-2">
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5e668c]">
                                Bottom Primary CTA
                              </span>
                              <InputField
                                label="Button Name"
                                value={cs.primaryCtaLabel}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { primaryCtaLabel: val })
                                }
                                placeholder={config.primaryCtaLabel || 'Buy This Service'}
                              />
                              <LinkInputField
                                label="Button Link (href)"
                                value={cs.primaryCtaHref}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { primaryCtaHref: val })
                                }
                                placeholder={config.primaryCtaHref || '/#contact'}
                                allowEmpty
                                emptyLabel="Inherit shared Primary CTA link"
                              />
                            </div>

                            <div className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF]/60 p-3 space-y-2">
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5e668c]">
                                Bottom Secondary CTA
                              </span>
                              <InputField
                                label="Button Name"
                                value={cs.secondaryCtaLabel}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { secondaryCtaLabel: val })
                                }
                                placeholder={
                                  config.secondaryCtaLabel || 'Request Custom Quote'
                                }
                              />
                              <LinkInputField
                                label="Button Link (href)"
                                value={cs.secondaryCtaHref}
                                onChange={(val) =>
                                  updateCaseStudy(idx, { secondaryCtaHref: val })
                                }
                                placeholder={config.secondaryCtaHref || '/#contact'}
                                allowEmpty
                                emptyLabel="Inherit shared Secondary CTA link"
                              />
                            </div>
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

      {activeTab === 'header-cta' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold">Case Study Breadcrumb</h3>
                    <p className="text-xs text-[#5e668c]">
                      Breadcrumb pill shown above the case study title (uses the main site navbar).
                    </p>
                  </div>
                  <ToggleField
                    label="Show Breadcrumb"
                    checked={config.showHeader}
                    onChange={(val) => updateField('showHeader', val)}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Breadcrumb Parent Label"
                    value={config.breadcrumbParentLabel}
                    onChange={(val) => updateField('breadcrumbParentLabel', val)}
                    placeholder="Projects"
                  />
                  <LinkInputField
                    label="Breadcrumb Parent Link (href)"
                    value={config.breadcrumbParentHref}
                    onChange={(val) => updateField('breadcrumbParentHref', val)}
                    placeholder="/#projects"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
                <h3 className="text-sm font-bold">Section Headings</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Challenge Heading"
                    value={config.challengeHeading}
                    onChange={(val) => updateField('challengeHeading', val)}
                    placeholder="The Challenge"
                  />
                  <InputField
                    label="Solution Heading"
                    value={config.solutionHeading}
                    onChange={(val) => updateField('solutionHeading', val)}
                    placeholder="The Solution"
                  />
                  <InputField
                    label="Deliverables Heading"
                    value={config.deliverablesHeading}
                    onChange={(val) => updateField('deliverablesHeading', val)}
                    placeholder="Key Deliverables"
                  />
                  <InputField
                    label="Bottom CTA Box Heading"
                    value={config.ctaCardHeading}
                    onChange={(val) => updateField('ctaCardHeading', val)}
                    placeholder="Ready to build something similar?"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
                <h3 className="text-sm font-bold">Shared Bottom CTA Buttons &amp; Links</h3>

                <div className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                      Bottom Primary CTA
                    </span>
                    <ToggleField
                      label="Visible"
                      checked={config.showPrimaryCta}
                      onChange={(val) => updateField('showPrimaryCta', val)}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField
                      label="Button Name"
                      value={config.primaryCtaLabel}
                      onChange={(val) => updateField('primaryCtaLabel', val)}
                      placeholder="Buy This Service"
                    />
                    <LinkInputField
                      label="Button Link (href)"
                      value={config.primaryCtaHref}
                      onChange={(val) => updateField('primaryCtaHref', val)}
                      placeholder="/#contact"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                      Bottom Secondary CTA
                    </span>
                    <ToggleField
                      label="Visible"
                      checked={config.showSecondaryCta}
                      onChange={(val) => updateField('showSecondaryCta', val)}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField
                      label="Button Name"
                      value={config.secondaryCtaLabel}
                      onChange={(val) => updateField('secondaryCtaLabel', val)}
                      placeholder="Request Custom Quote"
                    />
                    <LinkInputField
                      label="Button Link (href)"
                      value={config.secondaryCtaHref}
                      onChange={(val) => updateField('secondaryCtaHref', val)}
                      placeholder="/#contact"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'theme' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Page Background Gradient</h3>
              <p className="text-xs text-[#5e668c]">
                Three-stop gradient used across all project case study pages.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <ColorField
                label="Start Color"
                value={config.bgStart}
                onChange={(val) => updateField('bgStart', val)}
                fallback="#eef3ff"
              />
              <ColorField
                label="Middle Color"
                value={config.bgMid}
                onChange={(val) => updateField('bgMid', val)}
                fallback="#f5f6ff"
              />
              <ColorField
                label="End Color"
                value={config.bgEnd}
                onChange={(val) => updateField('bgEnd', val)}
                fallback="#fdf2ec"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Accent &amp; Checklist Colors</h3>
              <p className="text-xs text-[#5e668c]">
                Customize CTA button fill and deliverable checkmark icon colors.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ColorField
                label="CTA Button Accent"
                value={config.accentColor}
                onChange={(val) => updateField('accentColor', val)}
                fallback="#f49f77"
              />
              <ColorField
                label="Checklist Badge Color"
                value={config.checkColor}
                onChange={(val) => updateField('checkColor', val)}
                fallback="#4a7dff"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
