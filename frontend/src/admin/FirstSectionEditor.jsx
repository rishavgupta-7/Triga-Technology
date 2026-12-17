import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  getAdminFirstSection,
  resetAdminFirstSection,
  saveAdminFirstSection,
} from './api'
import LinkInputField from './LinkField'
import { DEFAULT_FIRST_SECTION } from '../Ui/First-secton'
import { Hero3DVisual, VISUAL_MODE_OPTIONS } from '../Ui/FirstSectionVisuals'

const METRIC_ICON_OPTIONS = [
  'Briefcase',
  'Users',
  'MessageCircle',
  'Rocket',
  'Sparkles',
  'Code2',
  'ShieldCheck',
  'Award',
  'Globe',
  'Zap',
]

const ORBIT_ICON_OPTIONS = [
  'Code2',
  'ShoppingBag',
  'Smartphone',
  'ShoppingCart',
  'UtensilsCrossed',
  'Globe',
  'Layers',
  'Sparkles',
  'Rocket',
  'Zap',
  'Briefcase',
  'ShieldCheck',
  'Cpu',
  'Database',
]

const TABS = [
  { id: 'text', label: 'Text & Headlines' },
  { id: 'visual', label: '3D Visual & Image' },
  { id: 'buttons-metrics', label: 'Buttons & Metrics' },
  { id: 'orbit-cards', label: 'Orbiting Cards' },
]

function moveItem(list, index, direction) {
  const next = [...list]
  const target = index + direction
  if (target < 0 || target >= next.length) return list
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

function InputField({ label, value, onChange, placeholder = '' }) {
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

export default function FirstSectionEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('text')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminFirstSection()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_FIRST_SECTION)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load first-section configuration.')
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

  const handleVisualImageUpload = (event) => {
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
      setError('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG 3D image.')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setError('3D image must be 8 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        setStatusMessage('')
        setConfig((prev) => ({
          ...prev,
          visualMode: 'custom-image',
          customVisualUrl: reader.result,
        }))
      }
    }
    reader.onerror = () => {
      setError('Could not read the selected image file.')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminFirstSection(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('First section changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save first-section configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminFirstSection()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('First section reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset first-section configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading first-section configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load First Section Editor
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
              setConfig(DEFAULT_FIRST_SECTION)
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

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">First Section Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Edit hero headlines, subtitle, CTA buttons, metrics, orbiting cards, and swap the 3D laptop visual.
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
            <span>{saving ? 'Saving...' : 'Save First Section'}</span>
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

      {activeTab === 'text' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <h3 className="text-sm font-bold">Hero Headline & Subtitle</h3>

            <TextAreaField
              label="Main Heading Lines"
              rows={4}
              value={config.headingLines}
              onChange={(val) => updateField('headingLines', val)}
              placeholder={'We Build Digital\nExperiences That\nMove Businesses'}
              hint="Each line break creates a new line in the hero headline."
            />

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <InputField
                label="Highlighted Accent Word / Line"
                value={config.headingHighlight}
                onChange={(val) => updateField('headingHighlight', val)}
                placeholder="Forward."
              />
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                  Highlight Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.headingHighlightColor || '#f49f77'}
                    onChange={(e) => updateField('headingHighlightColor', e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-xl border border-[#DCDFF7] bg-white p-1"
                  />
                  <input
                    type="text"
                    value={config.headingHighlightColor || '#f49f77'}
                    onChange={(e) => updateField('headingHighlightColor', e.target.value)}
                    className="w-24 rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-2 text-xs font-mono text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <TextAreaField
              label="Hero Subtitle"
              rows={4}
              value={config.subtitle}
              onChange={(val) => updateField('subtitle', val)}
              placeholder="**Triga Technology** is a product-focused tech company..."
              hint="Wrap words in **double asterisks** to make them bold (for example: **Triga Technology**)."
            />
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Top Category Pill</h3>
                <p className="text-xs text-[#5e668c]">
                  Tags displayed in the pill above the main headline.
                </p>
              </div>
              <ToggleField
                label="Visible"
                checked={config.showCategoryPill}
                onChange={(val) => updateField('showCategoryPill', val)}
              />
            </div>

            <div className="space-y-2.5">
              {(config.categoryTags || []).map((tag, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => {
                      const next = [...config.categoryTags]
                      next[idx] = e.target.value
                      updateField('categoryTags', next)
                    }}
                    className="flex-1 rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0]"
                  />
                  <button
                    type="button"
                    aria-label="Move tag up"
                    onClick={() =>
                      updateField('categoryTags', moveItem(config.categoryTags, idx, -1))
                    }
                    disabled={idx === 0}
                    className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move tag down"
                    onClick={() =>
                      updateField('categoryTags', moveItem(config.categoryTags, idx, 1))
                    }
                    disabled={idx === config.categoryTags.length - 1}
                    className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete tag"
                    onClick={() =>
                      updateField(
                        'categoryTags',
                        config.categoryTags.filter((_, i) => i !== idx)
                      )
                    }
                    className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-2 text-[#7a2021] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {(config.categoryTags?.length || 0) < 8 && (
              <button
                type="button"
                onClick={() =>
                  updateField('categoryTags', [...(config.categoryTags || []), 'New Tag'])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Category Tag</span>
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'visual' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <h3 className="text-sm font-bold">Select 3D Centerpiece Model or Image</h3>
              <p className="text-xs text-[#5e668c]">
                Switch the 3D laptop to another built-in 3D showcase or upload your own 3D image render.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {VISUAL_MODE_OPTIONS.map((option) => {
                  const selected = config.visualMode === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => updateField('visualMode', option.id)}
                      className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        selected
                          ? 'border-[#15172A] bg-[#15172A] text-[#F0EEFD] shadow-sm'
                          : 'border-[#DCDFF7] bg-white text-[#15172A] hover:bg-[#eef1ff]'
                      }`}
                    >
                      <div className="text-xs font-bold">{option.label}</div>
                      <div
                        className={`mt-1 text-[11px] ${
                          selected ? 'text-[#DCDFF7]' : 'text-[#5e668c]'
                        }`}
                      >
                        {option.description}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Custom 3D Image</h3>
                  <p className="text-xs text-[#5e668c]">
                    Upload a transparent PNG/WebP/SVG 3D render or paste an image URL.
                  </p>
                </div>
                <ImageIcon className="h-4 w-4 text-[#5e668c]" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload 3D Image</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
                    onChange={handleVisualImageUpload}
                    className="hidden"
                  />
                </label>

                {config.customVisualUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfig((prev) => ({
                        ...prev,
                        customVisualUrl: '',
                        visualMode:
                          prev.visualMode === 'custom-image' ? 'laptop' : prev.visualMode,
                      }))
                      setStatusMessage('')
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-3 py-2 text-xs font-semibold text-[#7a2021] transition hover:bg-[#F8D3D2] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Remove Custom Image</span>
                  </button>
                )}
              </div>

              <InputField
                label="Or Custom 3D Image URL"
                value={config.customVisualUrl?.startsWith('data:') ? '' : config.customVisualUrl}
                onChange={(val) => {
                  setStatusMessage('')
                  setConfig((prev) => ({
                    ...prev,
                    customVisualUrl: val,
                    visualMode: val.trim() ? 'custom-image' : prev.visualMode,
                  }))
                }}
                placeholder="https://example.com/3d-render.png"
              />

              <InputField
                label="Image Alt Text (Accessibility)"
                value={config.customVisualAlt}
                onChange={(val) => updateField('customVisualAlt', val)}
                placeholder="3D Showcase Visual"
              />

              {config.visualMode === 'custom-image' && !config.customVisualUrl && (
                <p className="rounded-xl border border-[#f2c49c] bg-[#fdece4]/70 px-3 py-2 text-xs text-[#8a3c1b]">
                  Upload an image or enter a URL above to display your custom 3D image. Until one is set, the preview defaults to the 3D Laptop.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <h3 className="text-sm font-bold">Stage & 3D Effects</h3>
              <div className="flex flex-wrap gap-5">
                <ToggleField
                  label="Interactive 3D Tilt on Hover"
                  checked={config.enable3dTilt}
                  onChange={(val) => updateField('enable3dTilt', val)}
                />
                <ToggleField
                  label="Show Dashed Orbit Ring"
                  checked={config.showOrbitRing}
                  onChange={(val) => updateField('showOrbitRing', val)}
                />
                <ToggleField
                  label="Show Peach Radial Glow"
                  checked={config.showGlow}
                  onChange={(val) => updateField('showGlow', val)}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#DCDFF7] bg-gradient-to-br from-[#eef3ff] via-[#f7f9ff] to-[#fdece4] p-5 sticky top-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5e668c]">
                  Live 3D Stage Preview
                </span>
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#15172A]">
                  {VISUAL_MODE_OPTIONS.find((m) => m.id === config.visualMode)?.label ||
                    '3D Laptop'}
                </span>
              </div>

              <div className="relative flex items-center justify-center min-h-[300px] overflow-hidden rounded-xl border border-white/80 bg-white/35 p-4">
                {config.showOrbitRing && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-[#8ca2e8]/40"
                  />
                )}
                {config.showGlow && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 right-0 w-56 h-56 rounded-full opacity-90"
                    style={{
                      background:
                        'radial-gradient(circle at 45% 45%, rgba(252, 203, 180, 0.88) 0%, rgba(252, 203, 180, 0.3) 55%, rgba(252, 203, 180, 0) 75%)',
                    }}
                  />
                )}
                <Hero3DVisual
                  visualMode={config.visualMode}
                  customVisualUrl={config.customVisualUrl}
                  customVisualAlt={config.customVisualAlt}
                  enable3dTilt={config.enable3dTilt}
                  compact
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'buttons-metrics' && (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Primary Button (Coral)</h3>
                <ToggleField
                  label="Visible"
                  checked={config.showPrimaryCta}
                  onChange={(val) => updateField('showPrimaryCta', val)}
                />
              </div>
              <InputField
                label="Button Label"
                value={config.primaryCtaLabel}
                onChange={(val) => updateField('primaryCtaLabel', val)}
                placeholder="Get Started"
              />
              <LinkInputField
                label="Link (href)"
                value={config.primaryCtaHref}
                onChange={(val) => updateField('primaryCtaHref', val)}
                placeholder="#contact"
              />
            </div>

            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Secondary Button (Light)</h3>
                <ToggleField
                  label="Visible"
                  checked={config.showSecondaryCta}
                  onChange={(val) => updateField('showSecondaryCta', val)}
                />
              </div>
              <InputField
                label="Button Label"
                value={config.secondaryCtaLabel}
                onChange={(val) => updateField('secondaryCtaLabel', val)}
                placeholder="Explore Our Work"
              />
              <LinkInputField
                label="Link (href)"
                value={config.secondaryCtaHref}
                onChange={(val) => updateField('secondaryCtaHref', val)}
                placeholder="#work"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">Metrics Strip</h3>
                <p className="text-xs text-[#5e668c]">
                  Stats shown in the glass card below the CTA buttons.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <ToggleField
                  label="Show Metrics"
                  checked={config.showMetrics}
                  onChange={(val) => updateField('showMetrics', val)}
                />
                {(config.metrics?.length || 0) < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField('metrics', [
                        ...(config.metrics || []),
                        { iconName: 'Rocket', value: '100%', label: 'Client Satisfaction' },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Metric</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {(config.metrics || []).map((metric, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5e668c]">
                      Metric #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateField('metrics', moveItem(config.metrics, idx, -1))
                        }
                        disabled={idx === 0}
                        className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateField('metrics', moveItem(config.metrics, idx, 1))
                        }
                        disabled={idx === config.metrics.length - 1}
                        className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'metrics',
                            config.metrics.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <InputField
                    label="Value"
                    value={metric.value}
                    onChange={(val) => {
                      const next = [...config.metrics]
                      next[idx] = { ...next[idx], value: val }
                      updateField('metrics', next)
                    }}
                    placeholder="50+"
                  />
                  <InputField
                    label="Label"
                    value={metric.label}
                    onChange={(val) => {
                      const next = [...config.metrics]
                      next[idx] = { ...next[idx], label: val }
                      updateField('metrics', next)
                    }}
                    placeholder="Projects Delivered"
                  />
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Icon
                    </label>
                    <select
                      value={metric.iconName || 'Briefcase'}
                      onChange={(e) => {
                        const next = [...config.metrics]
                        next[idx] = { ...next[idx], iconName: e.target.value }
                        updateField('metrics', next)
                      }}
                      className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                    >
                      {METRIC_ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orbit-cards' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4">
            <div>
              <h3 className="text-sm font-bold">Floating Orbiting Service Cards</h3>
              <p className="text-xs text-[#5e668c]">
                Up to 5 floating badges arranged around the 3D visual.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <ToggleField
                label="Show Orbiting Cards"
                checked={config.showOrbitCards}
                onChange={(val) => updateField('showOrbitCards', val)}
              />
              {(config.orbitCards?.length || 0) < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    updateField('orbitCards', [
                      ...(config.orbitCards || []),
                      {
                        id: `card-${Date.now()}`,
                        titleTop: 'Custom',
                        titleBottom: 'Service',
                        iconName: 'Sparkles',
                        layout: 'col',
                        theme: 'lavender',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Card</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(config.orbitCards || []).map((card, idx) => (
              <div
                key={card.id || idx}
                className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5e668c]">
                    Orbit Card #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateField('orbitCards', moveItem(config.orbitCards, idx, -1))
                      }
                      disabled={idx === 0}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('orbitCards', moveItem(config.orbitCards, idx, 1))
                      }
                      disabled={idx === config.orbitCards.length - 1}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'orbitCards',
                          config.orbitCards.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Top Line"
                    value={card.titleTop}
                    onChange={(val) => {
                      const next = [...config.orbitCards]
                      next[idx] = { ...next[idx], titleTop: val }
                      updateField('orbitCards', next)
                    }}
                    placeholder="MERN"
                  />
                  <InputField
                    label="Bottom Line"
                    value={card.titleBottom}
                    onChange={(val) => {
                      const next = [...config.orbitCards]
                      next[idx] = { ...next[idx], titleBottom: val }
                      updateField('orbitCards', next)
                    }}
                    placeholder="Development"
                  />
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Icon
                    </label>
                    <select
                      value={card.iconName || 'Code2'}
                      onChange={(e) => {
                        const next = [...config.orbitCards]
                        next[idx] = { ...next[idx], iconName: e.target.value }
                        updateField('orbitCards', next)
                      }}
                      className="w-full rounded-xl border border-[#DCDFF7] bg-white px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0]"
                    >
                      {ORBIT_ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                        Layout
                      </label>
                      <select
                        value={card.layout || 'col'}
                        onChange={(e) => {
                          const next = [...config.orbitCards]
                          next[idx] = { ...next[idx], layout: e.target.value }
                          updateField('orbitCards', next)
                        }}
                        className="w-full rounded-xl border border-[#DCDFF7] bg-white px-2.5 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0]"
                      >
                        <option value="row">Row</option>
                        <option value="col">Column</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                        Icon Theme
                      </label>
                      <select
                        value={card.theme || 'lavender'}
                        onChange={(e) => {
                          const next = [...config.orbitCards]
                          next[idx] = { ...next[idx], theme: e.target.value }
                          updateField('orbitCards', next)
                        }}
                        className="w-full rounded-xl border border-[#DCDFF7] bg-white px-2.5 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0]"
                      >
                        <option value="lavender">Lavender</option>
                        <option value="dark">Dark</option>
                        <option value="peach">Peach</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
