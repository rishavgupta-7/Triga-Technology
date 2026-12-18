import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  PanelBottom,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  getAdminFooter,
  resetAdminFooter,
  saveAdminFooter,
} from './api'
import LinkInputField from './LinkField'
import { DEFAULT_FOOTER_CONFIG } from '../Ui/Footer'

const TABS = [
  { id: 'brand', label: 'Logo, Brand & Colors' },
  { id: 'columns', label: 'Footer Link Columns' },
  { id: 'socials', label: 'Social Links' },
]

const SOCIAL_PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'github', label: 'GitHub' },
  { value: 'twitter', label: 'X (Twitter)' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'website', label: 'Website' },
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

function ColorField({ label, value, onChange, fallback = '#171936' }) {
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

function LinkColumnEditor({
  title,
  headingValue,
  onHeadingChange,
  links,
  onLinksChange,
}) {
  return (
    <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#15172A]">
            {title} ({links?.length || 0}/12)
          </h3>
          <p className="text-xs text-[#5e668c]">
            Manage the heading and links displayed in this footer column.
          </p>
        </div>
        {(links?.length || 0) < 12 && (
          <button
            type="button"
            onClick={() =>
              onLinksChange([...(links || []), { label: 'New Link', href: '/' }])
            }
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Link</span>
          </button>
        )}
      </div>

      <div className="max-w-md">
        <InputField
          label="Column Heading"
          value={headingValue}
          onChange={onHeadingChange}
        />
      </div>

      <div className="space-y-3">
        {(links || []).map((link, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#DCDFF7] bg-white p-4"
          >
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-end">
              <InputField
                label={`Link #${idx + 1} Label`}
                value={link.label}
                onChange={(val) => {
                  const next = [...links]
                  next[idx] = { ...next[idx], label: val }
                  onLinksChange(next)
                }}
                placeholder="e.g. About Us"
              />
              <LinkInputField
                label="Link (href)"
                value={link.href}
                onChange={(val) => {
                  const next = [...links]
                  next[idx] = { ...next[idx], href: val }
                  onLinksChange(next)
                }}
              />
              <div className="flex items-center gap-1.5 md:pb-0.5">
                <button
                  type="button"
                  aria-label="Move link up"
                  disabled={idx === 0}
                  onClick={() => onLinksChange(moveItem(links, idx, -1))}
                  className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] transition hover:bg-[#eef1ff] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move link down"
                  disabled={idx === links.length - 1}
                  onClick={() => onLinksChange(moveItem(links, idx, 1))}
                  className="rounded-lg border border-[#DCDFF7] bg-white p-2 text-[#15172A] transition hover:bg-[#eef1ff] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete link"
                  onClick={() =>
                    onLinksChange(links.filter((_, i) => i !== idx))
                  }
                  className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-2 text-[#7a2021] transition hover:bg-[#F8D3D2] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {(links?.length || 0) === 0 && (
          <p className="rounded-xl border border-dashed border-[#DCDFF7] bg-white/70 px-4 py-5 text-center text-xs text-[#5e668c]">
            No links in this column yet. Click &ldquo;Add Link&rdquo; to create one.
          </p>
        )}
      </div>
    </div>
  )
}

export default function FooterEditor({ onUnauthorized }) {
  const [config, setConfig] = useState(null)
  const [activeTab, setActiveTab] = useState('brand')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getAdminFooter()
      .then((data) => {
        if (!active) return
        setConfig(data.config || DEFAULT_FOOTER_CONFIG)
        setUpdatedAt(data.updatedAt || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load footer configuration.')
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
      'image/avif',
      'image/bmp',
      'image/svg+xml',
    ]
    if (file.type && !allowedTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, WebP, AVIF, GIF, or SVG logo image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo image must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('')
        updateField('logoUrl', reader.result)
      }
    }
    reader.onerror = () => setError('Could not read the selected logo image.')
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!config) return
    setSaving(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await saveAdminFooter(config)
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Footer changes saved to PostgreSQL.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to save footer configuration.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    setError('')
    setStatusMessage('')
    try {
      const data = await resetAdminFooter()
      setConfig(data.config)
      setUpdatedAt(data.updatedAt)
      setStatusMessage('Footer reset to default configuration.')
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Failed to reset footer configuration.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm">
        <p className="text-sm text-[#5e668c]">
          Loading footer configuration...
        </p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="rounded-2xl border border-[#e79a96] bg-white/90 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#7a2021]">
            Could not load Footer Editor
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
              setConfig(DEFAULT_FOOTER_CONFIG)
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

  const socialLinks = config.socialLinks || []

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PanelBottom className="h-5 w-5 text-[#15172A]" />
            <h2 className="text-lg font-bold text-[#15172A]">Footer Manager</h2>
          </div>
          <p className="mt-1 text-xs text-[#5e668c]">
            Upload your footer logo, customize brand text, edit link columns, social icons, and copyright.
            {updatedAt ? ` Last saved: ${new Date(updatedAt).toLocaleString()}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/#footer"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Footer</span>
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
            <span>{saving ? 'Saving...' : 'Save Footer'}</span>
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
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Footer Brand &amp; Logo</h3>
                <p className="text-xs text-[#5e668c]">
                  Upload a custom logo or leave blank to use the default Triga emblem.
                </p>
              </div>
              <ToggleField
                label="Show Brand"
                checked={config.showBrand}
                onChange={(val) => updateField('showBrand', val)}
              />
            </div>

            <div className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt="Footer logo preview"
                    className="h-12 w-auto max-w-[160px] rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] object-contain p-1"
                  />
                ) : (
                  <div className="flex h-12 w-28 items-center justify-center rounded-lg border border-dashed border-[#DCDFF7] bg-[#F8F9FF] text-[11px] font-semibold text-[#5e668c]">
                    Default SVG
                  </div>
                )}

                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {config.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoUrl', '')}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e79a96] bg-[#F8D3D2]/50 px-3 py-2 text-xs font-semibold text-[#7a2021] hover:bg-[#F8D3D2] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Remove Logo</span>
                  </button>
                )}
              </div>

              <InputField
                label="Or Logo Image URL"
                value={config.logoUrl?.startsWith('data:') ? '' : config.logoUrl}
                onChange={(val) => updateField('logoUrl', val)}
                placeholder="https://example.com/logo.png or /logo.svg"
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

            <LinkInputField
              label="Brand Logo Link (href)"
              value={config.brandHref}
              onChange={(val) => updateField('brandHref', val)}
              placeholder="/"
            />
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
              <h3 className="text-sm font-bold">Copyright &amp; Colors</h3>
              <InputField
                label="Copyright Text"
                value={config.copyrightText}
                onChange={(val) => updateField('copyrightText', val)}
                placeholder="© 2026 Triga Technology. All rights reserved."
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <ColorField
                  label="Headings &amp; Brand Color"
                  value={config.textColor}
                  onChange={(val) => updateField('textColor', val)}
                  fallback="#171936"
                />
                <ColorField
                  label="Links &amp; Copyright Color"
                  value={config.linkColor}
                  onChange={(val) => updateField('linkColor', val)}
                  fallback="#2c304f"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'columns' && (
        <div className="space-y-5">
          <LinkColumnEditor
            title="Column 1"
            headingValue={config.companyHeading}
            onHeadingChange={(val) => updateField('companyHeading', val)}
            links={config.companyLinks}
            onLinksChange={(val) => updateField('companyLinks', val)}
          />
          <LinkColumnEditor
            title="Column 2"
            headingValue={config.servicesHeading}
            onHeadingChange={(val) => updateField('servicesHeading', val)}
            links={config.serviceLinks}
            onLinksChange={(val) => updateField('serviceLinks', val)}
          />
          <LinkColumnEditor
            title="Column 3"
            headingValue={config.resourcesHeading}
            onHeadingChange={(val) => updateField('resourcesHeading', val)}
            links={config.resourceLinks}
            onLinksChange={(val) => updateField('resourceLinks', val)}
          />
        </div>
      )}

      {activeTab === 'socials' && (
        <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/70 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">
                Social Links ({socialLinks.length}/8)
              </h3>
              <p className="text-xs text-[#5e668c]">
                Icons shown under the Stay Connected section in the footer.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ToggleField
                label="Show Socials"
                checked={config.showSocials}
                onChange={(val) => updateField('showSocials', val)}
              />
              {socialLinks.length < 8 && (
                <button
                  type="button"
                  onClick={() =>
                    updateField('socialLinks', [
                      ...socialLinks,
                      {
                        name: 'website',
                        label: 'Website',
                        href: 'https://trigatechnology.com',
                      },
                    ])
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#BDCEF6] px-3.5 py-2 text-xs font-bold text-[#15172A] transition hover:bg-[#97B9F0] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Social</span>
                </button>
              )}
            </div>
          </div>

          <div className="max-w-sm">
            <InputField
              label="Socials Section Heading"
              value={config.socialsHeading}
              onChange={(val) => updateField('socialsHeading', val)}
              placeholder="Stay Connected"
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {socialLinks.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#DCDFF7] bg-white p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5e668c]">
                    Social #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateField(
                          'socialLinks',
                          moveItem(socialLinks, idx, -1)
                        )
                      }
                      className="rounded-lg border border-[#DCDFF7] bg-white p-1 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === socialLinks.length - 1}
                      onClick={() =>
                        updateField(
                          'socialLinks',
                          moveItem(socialLinks, idx, 1)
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
                          'socialLinks',
                          socialLinks.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1 text-[#7a2021] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#15172A]">
                      Platform Icon
                    </label>
                    <select
                      value={item.name || 'website'}
                      onChange={(e) => {
                        const next = [...socialLinks]
                        next[idx] = { ...next[idx], name: e.target.value }
                        updateField('socialLinks', next)
                      }}
                      className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-2 text-sm text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
                    >
                      {SOCIAL_PLATFORMS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <InputField
                    label="Aria Label"
                    value={item.label}
                    onChange={(val) => {
                      const next = [...socialLinks]
                      next[idx] = { ...next[idx], label: val }
                      updateField('socialLinks', next)
                    }}
                  />
                  <div className="sm:col-span-2">
                    <InputField
                      label="URL (href)"
                      value={item.href}
                      onChange={(val) => {
                        const next = [...socialLinks]
                        next[idx] = { ...next[idx], href: val }
                        updateField('socialLinks', next)
                      }}
                      placeholder="https://..."
                    />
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
