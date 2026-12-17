import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  getAdminThirdSection,
  resetAdminThirdSection,
  saveAdminThirdSection,
} from './api'
import LinkInputField from './LinkField'
import { DEFAULT_THIRD_SECTION } from '../Ui/Third-section'

const TABS = [
  { id: 'overview', label: 'Text, Buttons & Links' },
  { id: 'projects', label: 'Project Cards Deck' },
  { id: 'theme', label: 'Colors & Layout' },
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

function ColorField({ label, value, onChange, fallback = '#DCE6FF' }) {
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

export default function ThirdSectionEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedProjects, setExpandedProjects] = useState({ 0: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminThirdSection()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_THIRD_SECTION)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load third-section configuration.')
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

  const updateProject = (index, updater) => {
    setStatusMessage('')
    setConfig((prev) => {
      const next = [...(prev.projects || [])]
      const current = next[index]
      if (!current) return prev
      next[index] =
        typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      return { ...prev, projects: next }
    })
  }

  const toggleProjectExpanded = (index) => {
    setExpandedProjects((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const handleProjectImageUpload = (index, event) => {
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
      setError('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG project image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Project image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        updateProject(index, { image: reader.result })
      }
    }
    reader.onerror = () => {
      setError('Could not read the selected project image file.')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminThirdSection(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Third section changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save third-section configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminThirdSection()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Third section reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset third-section configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading third-section configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Third Section Editor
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
              setConfig(DEFAULT_THIRD_SECTION)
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

  const projects = config.projects || []

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">Third Section Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Edit the Selected Work header, intro copy, card buttons &amp; links, and stacked project cards.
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
            <span>{saving ? 'Saving...' : 'Save Third Section'}</span>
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
                    Header strip rendered above the Selected Work intro.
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
                value={config.topBarTitle}
                onChange={(val) => updateField('topBarTitle', val)}
                placeholder="Selected Work"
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
                  placeholder="Scroll to explore · Click any build to preview"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Intro Headline &amp; Scroll Pill</h3>
                  <p className="text-xs text-[#5e668c]">
                    Centered headline, description, and scroll cue above the card deck.
                  </p>
                </div>
                <ToggleField
                  label="Show Intro"
                  checked={config.showIntro}
                  onChange={(val) => updateField('showIntro', val)}
                />
              </div>

              <InputField
                label="Main Title"
                value={config.title}
                onChange={(val) => updateField('title', val)}
                placeholder="Our Projects"
              />

              <TextAreaField
                label="Subtitle"
                rows={2}
                value={config.subtitle}
                onChange={(val) => updateField('subtitle', val)}
                placeholder="Real web, e-commerce, and mobile builds crafted by Triga Technology for growing brands."
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#15172A]">
                    Scroll Indicator Pill
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showScrollPill}
                    onChange={(val) => updateField('showScrollPill', val)}
                  />
                </div>
                <InputField
                  label="Scroll Indicator Text"
                  value={config.scrollIndicatorText}
                  onChange={(val) => updateField('scrollIndicatorText', val)}
                  placeholder="Scroll to explore"
                />
              </div>
            </div>
          </div>

          {/* Card Action Buttons */}
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold">Default Project Card Action Buttons</h3>
                <p className="text-xs text-[#5e668c]">
                  Set default button names and links shown on each project card. Individual cards can override these in Project Cards Deck.
                </p>
              </div>

              <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-[#DCE6FF] px-3 py-2 shadow-sm">
                {config.showPrimaryButton && (
                  <span
                    className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: config.primaryButtonBg || '#16162c',
                      color: config.primaryButtonTextColor || '#ffffff',
                    }}
                  >
                    {config.primaryButtonLabel || 'View Website'}
                  </span>
                )}
                {config.showSecondaryButton && (
                  <span className="inline-flex items-center rounded-full border border-[#16162c]/25 bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#16162c]">
                    {config.secondaryButtonLabel || 'Buy Service'}
                  </span>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                    Primary Button (Website Link)
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showPrimaryButton}
                    onChange={(val) => updateField('showPrimaryButton', val)}
                  />
                </div>
                <InputField
                  label="Default Button Name"
                  value={config.primaryButtonLabel}
                  onChange={(val) => updateField('primaryButtonLabel', val)}
                  placeholder="View Website"
                  hint="Each project's own Website Link (href) is edited in Project Cards Deck."
                />
              </div>

              <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                    Secondary Button (Service Action)
                  </span>
                  <ToggleField
                    label="Visible"
                    checked={config.showSecondaryButton}
                    onChange={(val) => updateField('showSecondaryButton', val)}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Default Button Name"
                    value={config.secondaryButtonLabel}
                    onChange={(val) => updateField('secondaryButtonLabel', val)}
                    placeholder="Buy Service"
                  />
                  <LinkInputField
                    label="Default Button Link (href)"
                    value={config.secondaryButtonHref}
                    onChange={(val) => updateField('secondaryButtonHref', val)}
                    placeholder="#contact or https://..."
                    allowEmpty
                    emptyLabel="No Link (Callback only)"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCDFF7] bg-white/90 px-4 py-3">
              <div className="text-xs text-[#4a5173]">
                Want to edit project titles, tab labels, images, colors, or per-card button links?
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Edit {projects.length} Project Cards</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Optional Section Footer &amp; Empty State</h3>
                <p className="text-xs text-[#5e668c]">
                  Optional footer shown below the stacked cards, plus fallback text if no projects exist.
                </p>
              </div>
              <ToggleField
                label="Show Section Footer"
                checked={config.showFooter}
                onChange={(val) => updateField('showFooter', val)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <InputField
                label="Footer Title"
                value={config.footerTitle}
                onChange={(val) => updateField('footerTitle', val)}
                placeholder="Triga Technology"
              />
              <InputField
                label="Footer Subtitle"
                value={config.footerSubtitle}
                onChange={(val) => updateField('footerSubtitle', val)}
                placeholder="Web · E-commerce · Mobile Apps · Restaurants"
              />
              <InputField
                label="Empty State Message"
                value={config.emptyStateText}
                onChange={(val) => updateField('emptyStateText', val)}
                placeholder="Add at least one project to display the portfolio deck."
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">Project Cards ({projects.length}/20)</h3>
              <p className="text-xs text-[#5e668c]">
                Edit each stacked folder card&apos;s tab title, headline, description, image, colors, and button links.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = projects.some((_, i) => !expandedProjects[i])
                    const next = {}
                    projects.forEach((_, i) => {
                      next[i] = anyClosed
                    })
                    setExpandedProjects(next)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-xs font-semibold text-[#15172A] hover:bg-[#eef1ff] cursor-pointer"
                >
                  <span>
                    {projects.some((_, i) => !expandedProjects[i])
                      ? 'Expand All'
                      : 'Collapse All'}
                  </span>
                </button>
              )}
              {projects.length < 20 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = projects.length + 1
                    const padded = nextIndex < 10 ? `0${nextIndex}` : `${nextIndex}`
                    const newProject = {
                      id: `new-project-${nextIndex}`,
                      tabTitle: `${padded} · New Project`,
                      title: `New Project ${nextIndex}`,
                      description:
                        'Describe the client challenge, solution architecture, and measurable outcome.',
                      image:
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80',
                      link: '#contact',
                      primaryButtonLabel: '',
                      secondaryButtonLabel: '',
                      secondaryButtonHref: '',
                      serviceName: 'Custom Website Development',
                      color: '#DCE6FF',
                      textColor: '#16162c',
                    }
                    updateField('projects', [...projects, newProject])
                    setExpandedProjects((prev) => ({
                      ...prev,
                      [projects.length]: true,
                    }))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project Card</span>
                </button>
              )}
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
              No projects configured. Click &ldquo;Add Project Card&rdquo; above to add one.
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((project, idx) => {
                const isExpanded = Boolean(expandedProjects[idx])
                return (
                  <div
                    key={`${project.id || 'project'}-${idx}`}
                    className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl px-4 py-3 bg-white/80">
                      <button
                        type="button"
                        onClick={() => toggleProjectExpanded(idx)}
                        className="flex items-center gap-3 text-left flex-1 min-w-[200px] cursor-pointer"
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold border border-black/10"
                          style={{
                            backgroundColor: project.color || '#DCE6FF',
                            color: project.textColor || '#16162c',
                          }}
                        >
                          {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#15172A]">
                            {project.title || `Project ${idx + 1}`}
                          </div>
                          <div className="text-xs text-[#5e668c]">
                            {project.tabTitle || 'No tab title'}
                            {project.serviceName ? ` · ${project.serviceName}` : ''}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move project up"
                          disabled={idx === 0}
                          onClick={() => {
                            updateField('projects', moveItem(projects, idx, -1))
                            setExpandedProjects((prev) => ({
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
                          aria-label="Move project down"
                          disabled={idx === projects.length - 1}
                          onClick={() => {
                            updateField('projects', moveItem(projects, idx, 1))
                            setExpandedProjects((prev) => ({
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
                          aria-label="Delete project"
                          onClick={() =>
                            updateField(
                              'projects',
                              projects.filter((_, i) => i !== idx)
                            )
                          }
                          className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProjectExpanded(idx)}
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
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <InputField
                            label="Folder Tab Title"
                            value={project.tabTitle}
                            onChange={(val) => updateProject(idx, { tabTitle: val })}
                            placeholder="01 · Nepalhotspot Web"
                          />
                          <InputField
                            label="Project Headline"
                            value={project.title}
                            onChange={(val) => updateProject(idx, { title: val })}
                            placeholder="Nepalhotspot Website"
                          />
                          <InputField
                            label="Service Category"
                            value={project.serviceName}
                            onChange={(val) => updateProject(idx, { serviceName: val })}
                            placeholder="Custom Website Development"
                          />
                          <InputField
                            label="Project ID (Slug)"
                            value={project.id}
                            onChange={(val) => updateProject(idx, { id: val })}
                            placeholder="nepalhotspot-website"
                          />
                        </div>

                        <TextAreaField
                          label="Project Description"
                          rows={3}
                          value={project.description}
                          onChange={(val) => updateProject(idx, { description: val })}
                        />

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-3">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                              Card Buttons &amp; Links
                            </h4>
                            <p className="text-[11px] text-[#5e668c]">
                              Leave button name or secondary link blank to inherit defaults from &ldquo;Text, Buttons &amp; Links&rdquo;.
                            </p>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <InputField
                              label="Primary Button Name"
                              value={project.primaryButtonLabel}
                              onChange={(val) =>
                                updateProject(idx, { primaryButtonLabel: val })
                              }
                              placeholder={config.primaryButtonLabel || 'View Website'}
                            />
                            <LinkInputField
                              label="Primary Button Link (href)"
                              value={project.link}
                              onChange={(val) => updateProject(idx, { link: val })}
                              placeholder="https://... or #contact"
                            />
                            <InputField
                              label="Secondary Button Name"
                              value={project.secondaryButtonLabel}
                              onChange={(val) =>
                                updateProject(idx, { secondaryButtonLabel: val })
                              }
                              placeholder={config.secondaryButtonLabel || 'Buy Service'}
                            />
                            <LinkInputField
                              label="Secondary Button Link (href)"
                              value={project.secondaryButtonHref}
                              onChange={(val) =>
                                updateProject(idx, { secondaryButtonHref: val })
                              }
                              placeholder={config.secondaryButtonHref || '#contact'}
                              allowEmpty
                              emptyLabel="Inherit default Secondary Button link"
                            />
                          </div>
                        </div>

                        <div className="rounded-xl border border-[#DCDFF7] bg-white p-4 space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                            Card Colors &amp; Preview Image
                          </h4>

                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <ColorField
                              label="Card &amp; Tab Background"
                              value={project.color}
                              onChange={(val) => updateProject(idx, { color: val })}
                              fallback="#DCE6FF"
                            />
                            <ColorField
                              label="Card Text Color"
                              value={project.textColor}
                              onChange={(val) => updateProject(idx, { textColor: val })}
                              fallback="#16162c"
                            />
                          </div>

                          <div className="flex flex-wrap items-end gap-3">
                            <div className="flex-1 min-w-[240px]">
                              <InputField
                                label="Project Image URL"
                                value={
                                  project.image?.startsWith('data:')
                                    ? ''
                                    : project.image
                                }
                                onChange={(val) => updateProject(idx, { image: val })}
                                placeholder="https://... or upload an image file"
                              />
                            </div>
                            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2.5 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
                                onChange={(e) => handleProjectImageUpload(idx, e)}
                                className="hidden"
                              />
                            </label>
                            {project.image && (
                              <button
                                type="button"
                                onClick={() => updateProject(idx, { image: '' })}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-3 py-2.5 text-xs font-semibold text-[#7a2021] hover:bg-[#F8D3D2] cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Clear Image</span>
                              </button>
                            )}
                          </div>

                          {project.image && (
                            <div className="overflow-hidden rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] p-2">
                              <img
                                src={project.image}
                                alt={project.title || 'Project preview'}
                                className="h-40 w-full rounded-lg object-cover"
                              />
                            </div>
                          )}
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
              <h3 className="text-sm font-bold">Section Theme Colors</h3>
              <p className="text-xs text-[#5e668c]">
                Customize the background, typography, and primary button colors for the Third Section.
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
                label="Subtitle Color"
                value={config.subtitleColor}
                onChange={(val) => updateField('subtitleColor', val)}
                fallback="#3a3d56"
              />
              <ColorField
                label="Primary Button Background"
                value={config.primaryButtonBg}
                onChange={(val) => updateField('primaryButtonBg', val)}
                fallback="#16162c"
              />
              <ColorField
                label="Primary Button Text"
                value={config.primaryButtonTextColor}
                onChange={(val) => updateField('primaryButtonTextColor', val)}
                fallback="#ffffff"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold">Visual Effects &amp; Smooth Scroll</h3>
              <p className="text-xs text-[#5e668c]">
                Control the pastel wave background and Lenis smooth scrolling behavior.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <ToggleField
                label="Show Pastel Wave Background"
                checked={config.showBackgroundWave}
                onChange={(val) => updateField('showBackgroundWave', val)}
              />
              <ToggleField
                label="Enable Lenis Smooth Scrolling"
                checked={config.enableLenis}
                onChange={(val) => updateField('enableLenis', val)}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
