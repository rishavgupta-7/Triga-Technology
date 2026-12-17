import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Blocks,
  CheckCircle2,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { getAdminNavbar, resetAdminNavbar, saveAdminNavbar } from './api'
import LinkInputField from './LinkField'

const ICON_OPTIONS = [
  'Sparkles',
  'BarChart3',
  'Zap',
  'Users',
  'Code2',
  'ShieldCheck',
  'Rocket',
  'Briefcase',
  'Building2',
  'MessagesSquare',
  'FileText',
  'GraduationCap',
  'BookOpen',
  'Blocks',
  'Globe',
  'Layers',
  'Mail',
]

const TABS = [
  { id: 'brand', label: 'Brand & Buttons' },
  { id: 'links', label: 'Direct Links' },
  { id: 'features', label: 'Features Menu' },
  { id: 'use-cases', label: 'Use Cases Menu' },
  { id: 'resources', label: 'Resources Menu' },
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

export default function NavbarEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('brand')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    let active = true
    getAdminNavbar()
      .then((data) => {
        if (!active) return
        setConfig(data.config)
        setUpdatedAt(data.updatedAt)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized()
          return
        }
        setError(err.message || 'Failed to load navbar configuration.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onUnauthorized])

  const updateField = (field, value) => {
    setStatusMessage('')
    setConfig((prev) => ({ ...prev, [field]: value }))
  }

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'image/svg+xml',
    ]
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, WebP, GIF, or SVG logo image.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Logo image must be 2 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        updateField('logoUrl', reader.result)
      }
    }
    reader.onerror = () => {
      setError('Could not read the selected logo file.')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminNavbar(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Navbar changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized()
        return
      }
      setError(err.message || 'Failed to save navbar configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminNavbar()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Navbar reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized()
        return
      }
      setError(err.message || 'Failed to reset navbar configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading || !config) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          {error || 'Loading navbar configuration...'}
        </p>
      </div>
    )
  }

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#15172A]">Navbar Manager</h2>
          <p className="mt-1 text-xs text-[#5e668c]">
            Edit menus, dropdown items, action buttons, and links shown on the live site.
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
            <span>{saving ? 'Saving...' : 'Save Navbar'}</span>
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

      {activeTab === 'brand' && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <h3 className="text-sm font-bold">Brand & Logo</h3>

            <div className="flex items-center justify-between rounded-xl border border-[#DCDFF7] bg-white px-4 py-3">
              <div className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[#15172A]">
                {config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt={config.brandName || 'Brand logo'}
                    className="h-8 w-auto max-w-[140px] rounded-lg object-contain"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15172A]">
                    <Blocks className="h-4 w-4 text-white" />
                  </span>
                )}
                {config.brandName ? <span>{config.brandName}</span> : null}
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5e668c]">
                Preview
              </span>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#15172A]">
                Logo Image
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {config.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoUrl', '')}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-3 py-2 text-xs font-semibold text-[#7a2021] transition hover:bg-[#F8D3D2] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Remove Logo</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#5e668c]">
                Upload PNG, JPG, WebP, or SVG (max 2 MB), or paste an image URL below.
              </p>
            </div>

            <InputField
              label="Or Logo Image URL"
              value={config.logoUrl?.startsWith('data:') ? '' : config.logoUrl}
              onChange={(val) => updateField('logoUrl', val)}
              placeholder="https://example.com/logo.png or /favicon.png"
            />

            <InputField
              label="Brand Name"
              value={config.brandName}
              onChange={(val) => updateField('brandName', val)}
              placeholder="Triga Technology"
            />
            <LinkInputField
              label="Brand Link (href)"
              value={config.brandHref}
              onChange={(val) => updateField('brandHref', val)}
              placeholder="/"
            />
          </div>

          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Home Link</h3>
                <ToggleField
                  label="Visible"
                  checked={config.showHome ?? true}
                  onChange={(val) => updateField('showHome', val)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Label"
                  value={config.homeLabel ?? 'Home'}
                  onChange={(val) => updateField('homeLabel', val)}
                  placeholder="Home"
                />
                <LinkInputField
                  label="Link (href)"
                  value={config.homeHref ?? '/'}
                  onChange={(val) => updateField('homeHref', val)}
                  placeholder="/"
                />
              </div>
            </div>

            <div className="border-t border-[#DCDFF7] pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Secondary Action (Log in)</h3>
                <ToggleField
                  label="Visible"
                  checked={config.showLogin}
                  onChange={(val) => updateField('showLogin', val)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Label"
                  value={config.loginLabel}
                  onChange={(val) => updateField('loginLabel', val)}
                />
                <LinkInputField
                  label="Link (href)"
                  value={config.loginHref}
                  onChange={(val) => updateField('loginHref', val)}
                />
              </div>
            </div>

            <div className="border-t border-[#DCDFF7] pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Primary CTA Button</h3>
                <ToggleField
                  label="Visible"
                  checked={config.showCta}
                  onChange={(val) => updateField('showCta', val)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Label"
                  value={config.ctaLabel}
                  onChange={(val) => updateField('ctaLabel', val)}
                />
                <LinkInputField
                  label="Link (href)"
                  value={config.ctaHref}
                  onChange={(val) => updateField('ctaHref', val)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Direct Top-Level Links</h3>
              <p className="text-xs text-[#5e668c]">
                Standalone links shown directly on the navbar (such as Pricing, Services, Contact).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateField('directLinks', [
                  ...config.directLinks,
                  { label: 'New Link', href: '#' },
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
          </div>

          <div className="space-y-3">
            {config.directLinks.map((link, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
              >
                <InputField
                  label="Menu Label"
                  value={link.label}
                  onChange={(val) => {
                    const next = [...config.directLinks]
                    next[idx] = { ...next[idx], label: val }
                    updateField('directLinks', next)
                  }}
                />
                <LinkInputField
                  label="Link (href)"
                  value={link.href}
                  onChange={(val) => {
                    const next = [...config.directLinks]
                    next[idx] = { ...next[idx], href: val }
                    updateField('directLinks', next)
                  }}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() =>
                      updateField('directLinks', moveItem(config.directLinks, idx, -1))
                    }
                    disabled={idx === 0}
                    className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() =>
                      updateField('directLinks', moveItem(config.directLinks, idx, 1))
                    }
                    disabled={idx === config.directLinks.length - 1}
                    className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete link"
                    onClick={() =>
                      updateField(
                        'directLinks',
                        config.directLinks.filter((_, i) => i !== idx)
                      )
                    }
                    className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-2 text-[#7a2021] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {config.directLinks.length === 0 && (
              <p className="rounded-xl bg-[#F8F9FF] px-4 py-6 text-center text-xs text-[#5e668c]">
                No direct top-level links configured.
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'features' && (
        <div className="space-y-5">
          <div className="grid gap-4 rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center justify-between">
              <ToggleField
                label="Show Features Dropdown"
                checked={config.featuresEnabled}
                onChange={(val) => updateField('featuresEnabled', val)}
              />
              <button
                type="button"
                onClick={() =>
                  updateField('features', [
                    ...config.features,
                    {
                      title: 'New Feature',
                      description: 'Describe this capability.',
                      href: '#',
                      iconName: 'Sparkles',
                      iconClassName: 'text-blue-500',
                      badge: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Feature Item</span>
              </button>
            </div>
            <InputField
              label="Menu Trigger Label"
              value={config.featuresLabel}
              onChange={(val) => updateField('featuresLabel', val)}
            />
            <InputField
              label="Footer Prompt Text"
              value={config.featuresFooterText}
              onChange={(val) => updateField('featuresFooterText', val)}
            />
            <InputField
              label="Footer Link Label"
              value={config.featuresFooterLinkLabel}
              onChange={(val) => updateField('featuresFooterLinkLabel', val)}
            />
            <LinkInputField
              label="Footer Link (href)"
              value={config.featuresFooterHref}
              onChange={(val) => updateField('featuresFooterHref', val)}
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {config.features.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5e668c]">
                    Item #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateField('features', moveItem(config.features, idx, -1))
                      }
                      disabled={idx === 0}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('features', moveItem(config.features, idx, 1))
                      }
                      disabled={idx === config.features.length - 1}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'features',
                          config.features.filter((_, i) => i !== idx)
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
                    label="Title"
                    value={item.title}
                    onChange={(val) => {
                      const next = [...config.features]
                      next[idx] = { ...next[idx], title: val }
                      updateField('features', next)
                    }}
                  />
                  <LinkInputField
                    label="Link (href)"
                    value={item.href}
                    onChange={(val) => {
                      const next = [...config.features]
                      next[idx] = { ...next[idx], href: val }
                      updateField('features', next)
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Icon
                    </label>
                    <select
                      value={item.iconName || 'Sparkles'}
                      onChange={(e) => {
                        const next = [...config.features]
                        next[idx] = { ...next[idx], iconName: e.target.value }
                        updateField('features', next)
                      }}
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
                    label="Badge (optional)"
                    value={item.badge}
                    onChange={(val) => {
                      const next = [...config.features]
                      next[idx] = { ...next[idx], badge: val }
                      updateField('features', next)
                    }}
                    placeholder="New"
                  />
                </div>
                <InputField
                  label="Description"
                  value={item.description}
                  onChange={(val) => {
                    const next = [...config.features]
                    next[idx] = { ...next[idx], description: val }
                    updateField('features', next)
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'use-cases' && (
        <div className="space-y-5">
          <div className="grid gap-4 rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center justify-between">
              <ToggleField
                label="Show Use Cases Dropdown"
                checked={config.useCasesEnabled}
                onChange={(val) => updateField('useCasesEnabled', val)}
              />
              <button
                type="button"
                onClick={() =>
                  updateField('useCases', [
                    ...config.useCases,
                    {
                      title: 'New Use Case',
                      description: 'Describe how teams use it.',
                      href: '#',
                      iconName: 'Rocket',
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Use Case</span>
              </button>
            </div>
            <InputField
              label="Menu Trigger Label"
              value={config.useCasesLabel}
              onChange={(val) => updateField('useCasesLabel', val)}
            />
            <InputField
              label="Promo Card Title"
              value={config.useCasesCardTitle}
              onChange={(val) => updateField('useCasesCardTitle', val)}
            />
            <InputField
              label="Promo Card Description"
              value={config.useCasesCardDescription}
              onChange={(val) => updateField('useCasesCardDescription', val)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Promo Link Label"
                value={config.useCasesCardLinkLabel}
                onChange={(val) => updateField('useCasesCardLinkLabel', val)}
              />
              <LinkInputField
                label="Promo Link (href)"
                value={config.useCasesCardHref}
                onChange={(val) => updateField('useCasesCardHref', val)}
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {config.useCases.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5e668c]">
                    Use Case #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateField('useCases', moveItem(config.useCases, idx, -1))
                      }
                      disabled={idx === 0}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('useCases', moveItem(config.useCases, idx, 1))
                      }
                      disabled={idx === config.useCases.length - 1}
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'useCases',
                          config.useCases.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <InputField
                    label="Title"
                    value={item.title}
                    onChange={(val) => {
                      const next = [...config.useCases]
                      next[idx] = { ...next[idx], title: val }
                      updateField('useCases', next)
                    }}
                  />
                  <LinkInputField
                    label="Link (href)"
                    value={item.href}
                    onChange={(val) => {
                      const next = [...config.useCases]
                      next[idx] = { ...next[idx], href: val }
                      updateField('useCases', next)
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Icon
                    </label>
                    <select
                      value={item.iconName || 'Rocket'}
                      onChange={(e) => {
                        const next = [...config.useCases]
                        next[idx] = { ...next[idx], iconName: e.target.value }
                        updateField('useCases', next)
                      }}
                      className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-3 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                    >
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <InputField
                  label="Description"
                  value={item.description}
                  onChange={(val) => {
                    const next = [...config.useCases]
                    next[idx] = { ...next[idx], description: val }
                    updateField('useCases', next)
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="space-y-5">
          <div className="grid gap-4 rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center justify-between">
              <ToggleField
                label="Show Resources Dropdown"
                checked={config.resourcesEnabled}
                onChange={(val) => updateField('resourcesEnabled', val)}
              />
              <button
                type="button"
                onClick={() =>
                  updateField('resourceGroups', [
                    ...config.resourceGroups,
                    { title: 'New Group', links: [{ title: 'New Link', href: '#', iconName: 'FileText' }] },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Link Group</span>
              </button>
            </div>
            <InputField
              label="Menu Trigger Label"
              value={config.resourcesLabel}
              onChange={(val) => updateField('resourcesLabel', val)}
            />
            <InputField
              label="Featured Card Title"
              value={config.resourcesFeaturedTitle}
              onChange={(val) => updateField('resourcesFeaturedTitle', val)}
            />
            <InputField
              label="Featured Card Description"
              value={config.resourcesFeaturedDescription}
              onChange={(val) => updateField('resourcesFeaturedDescription', val)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Featured Link Label"
                value={config.resourcesFeaturedLinkLabel}
                onChange={(val) => updateField('resourcesFeaturedLinkLabel', val)}
              />
              <LinkInputField
                label="Featured Link (href)"
                value={config.resourcesFeaturedHref}
                onChange={(val) => updateField('resourcesFeaturedHref', val)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {config.resourceGroups.map((group, gIdx) => (
              <div
                key={gIdx}
                className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-3"
              >
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <InputField
                      label={`Group #${gIdx + 1} Title`}
                      value={group.title}
                      onChange={(val) => {
                        const next = [...config.resourceGroups]
                        next[gIdx] = { ...next[gIdx], title: val }
                        updateField('resourceGroups', next)
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...config.resourceGroups]
                      next[gIdx] = {
                        ...next[gIdx],
                        links: [
                          ...next[gIdx].links,
                          { title: 'New Link', href: '#', iconName: 'FileText' },
                        ],
                      }
                      updateField('resourceGroups', next)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#BDCEF6] px-3 py-2 text-xs font-bold text-[#15172A] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Link</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Remove group"
                    onClick={() =>
                      updateField(
                        'resourceGroups',
                        config.resourceGroups.filter((_, i) => i !== gIdx)
                      )
                    }
                    className="rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 p-2 text-[#7a2021] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {group.links.map((link, lIdx) => (
                    <div
                      key={lIdx}
                      className="grid gap-2 rounded-xl border border-[#DCDFF7] bg-white p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                    >
                      <InputField
                        label="Title"
                        value={link.title}
                        onChange={(val) => {
                          const next = [...config.resourceGroups]
                          const links = [...next[gIdx].links]
                          links[lIdx] = { ...links[lIdx], title: val }
                          next[gIdx] = { ...next[gIdx], links }
                          updateField('resourceGroups', next)
                        }}
                      />
                      <LinkInputField
                        label="Link (href)"
                        value={link.href}
                        onChange={(val) => {
                          const next = [...config.resourceGroups]
                          const links = [...next[gIdx].links]
                          links[lIdx] = { ...links[lIdx], href: val }
                          next[gIdx] = { ...next[gIdx], links }
                          updateField('resourceGroups', next)
                        }}
                      />
                      <button
                        type="button"
                        aria-label="Delete link"
                        onClick={() => {
                          const next = [...config.resourceGroups]
                          next[gIdx] = {
                            ...next[gIdx],
                            links: next[gIdx].links.filter((_, i) => i !== lIdx),
                          }
                          updateField('resourceGroups', next)
                        }}
                        className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-2 text-[#7a2021] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
