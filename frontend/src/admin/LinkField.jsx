import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Globe, Hash, Link2, Sparkles, X } from 'lucide-react'
import { useSiteNavigationGroups } from './navigationTargets'

export default function LinkInputField({
  label,
  value,
  onChange,
  placeholder = 'Select page/section or type URL...',
  hint = '',
  allowEmpty = false,
  emptyLabel = 'No Link (Default Action)',
  compact = false,
}) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigationGroups = useSiteNavigationGroups()
  const allItems = useMemo(
    () => navigationGroups.flatMap((group) => group.items),
    [navigationGroups]
  )

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
        setSearchQuery('')
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const matchedPreset = useMemo(() => {
    const trimmed = (value || '').trim()
    if (!trimmed) return null
    return allItems.find((item) => item.value === trimmed) || null
  }, [value, allItems])

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return navigationGroups
    return navigationGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.value.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [searchQuery, navigationGroups])

  const selectValue = (nextValue) => {
    onChange(nextValue)
    setSearchQuery('')
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative min-w-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <label className="block shrink-0 text-xs font-semibold text-[#15172A]">{label}</label>
        {matchedPreset ? (
          <span className="inline-flex min-w-0 max-w-[165px] items-center gap-1 truncate rounded-full bg-[#BDCEF6]/60 px-2 py-0.5 text-[10px] font-bold text-[#15172A]">
            {matchedPreset.value.startsWith('/') ? (
              <Globe className="h-2.5 w-2.5 shrink-0" />
            ) : (
              <Hash className="h-2.5 w-2.5 shrink-0" />
            )}
            <span className="truncate">{matchedPreset.label}</span>
          </span>
        ) : null}
      </div>

      <div className="relative flex items-center">
        <Link2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5e668c]" />
        <input
          ref={inputRef}
          type="text"
          value={value ?? ''}
          onFocus={() => {
            setSearchQuery('')
            setOpen(true)
          }}
          onClick={() => {
            setSearchQuery('')
            setOpen(true)
          }}
          onChange={(e) => {
            const next = e.target.value
            onChange(next)
            setSearchQuery(next)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false)
              setSearchQuery('')
            }
          }}
          placeholder={placeholder}
          className={`w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] pl-8 pr-14 text-[#15172A] outline-none transition focus:border-[#97B9F0] focus:bg-white ${
            compact ? 'py-1.5 text-xs' : 'py-2 text-sm'
          }`}
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {value ? (
            <button
              type="button"
              aria-label="Clear link"
              onMouseDown={(e) => {
                e.preventDefault()
                onChange('')
                setSearchQuery('')
                setOpen(true)
                inputRef.current?.focus()
              }}
              className="rounded-lg p-1 text-[#5e668c] hover:bg-[#eef1ff] hover:text-[#15172A] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Choose page or section"
            onMouseDown={(e) => {
              e.preventDefault()
              setSearchQuery('')
              setOpen((prev) => !prev)
            }}
            className="rounded-lg p-1 text-[#5e668c] hover:bg-[#eef1ff] hover:text-[#15172A] cursor-pointer"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border border-[#DCDFF7] bg-white p-2 shadow-xl">
          {allowEmpty && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault()
                selectValue('')
              }}
              className={`mb-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                !value
                  ? 'bg-[#BDCEF6]/45 font-bold text-[#15172A]'
                  : 'text-[#4a5173] hover:bg-[#F8F9FF]'
              }`}
            >
              <span>{emptyLabel}</span>
              <span className="rounded-md bg-[#F0EEFD] px-1.5 py-0.5 font-mono text-[10px] text-[#5e668c]">
                blank
              </span>
            </button>
          )}

          {filteredGroups.map((group) => (
            <div key={group.group} className="mb-2 last:mb-0">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5e668c]">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isSelected = (value || '').trim() === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        selectValue(item.value)
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#15172A] text-[#F0EEFD]'
                          : 'text-[#15172A] hover:bg-[#F8F9FF]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold truncate">
                          {item.value.startsWith('/') ? (
                            <Globe className="h-3.5 w-3.5 shrink-0 opacity-75" />
                          ) : (
                            <Hash className="h-3.5 w-3.5 shrink-0 opacity-75" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </div>
                        <div
                          className={`text-[10px] truncate pl-5 ${
                            isSelected ? 'text-[#c9d0ee]' : 'text-[#5e668c]'
                          }`}
                        >
                          {item.description}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          isSelected
                            ? 'bg-white/15 text-[#F0EEFD]'
                            : 'bg-[#eef1ff] text-[#4a5173]'
                        }`}
                      >
                        {item.value}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {searchQuery.trim() &&
            !allItems.some((item) => item.value === searchQuery.trim()) && (
              <div className="mt-1 border-t border-[#DCDFF7] pt-1.5">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    selectValue(searchQuery.trim())
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#15172A] hover:bg-[#F8F9FF] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2251a8]" />
                    <span className="truncate">
                      Use custom link: {searchQuery.trim()}
                    </span>
                  </span>
                </button>
              </div>
            )}

          {filteredGroups.length === 0 && !searchQuery.trim() && (
            <div className="px-3 py-2 text-xs text-[#5e668c]">
              Type a URL (#section, /page, https://...) or pick an option.
            </div>
          )}
        </div>
      )}

      {hint ? <p className="mt-1 text-[11px] text-[#5e668c]">{hint}</p> : null}
    </div>
  )
}
