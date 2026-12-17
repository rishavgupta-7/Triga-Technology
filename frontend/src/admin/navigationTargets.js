import { useEffect, useState } from 'react'

export const STATIC_SITE_NAVIGATION_GROUPS = [
  {
    group: 'Pages',
    items: [
      {
        label: 'Home Page',
        value: '/',
        description: 'Main landing page with all sections',
        badge: 'Page',
      },
      {
        label: 'Services Page',
        value: '/services',
        description: 'Dedicated Services catalog & filters',
        badge: 'Page',
      },
      {
        label: 'Order Service Page',
        value: '/order-service',
        description: 'Service order & custom project request form',
        badge: 'Page',
      },
    ],
  },
  {
    group: 'Page Sections',
    items: [
      {
        label: 'First Section (Hero)',
        value: '#home',
        description: 'Top hero banner & headline',
        badge: 'Section',
      },
      {
        label: 'Second Section (Services 3D)',
        value: '#services',
        description: 'Interactive 3D service books showcase',
        badge: 'Section',
      },
      {
        label: 'Third Section (Projects)',
        value: '#projects',
        description: 'Selected Work stacked project deck',
        badge: 'Section',
      },
      {
        label: 'Work Section (Alias)',
        value: '#work',
        description: 'Scrolls to Selected Work section',
        badge: 'Section',
      },
      {
        label: 'Fourth Section (Testimonials)',
        value: '#testimonials',
        description: '3D client stories carousel',
        badge: 'Section',
      },
      {
        label: 'Contact / Footer Section',
        value: '#contact',
        description: 'Pre-footer marquee & contact footer',
        badge: 'Section',
      },
      {
        label: 'Footer',
        value: '#footer',
        description: 'Bottom site footer links & socials',
        badge: 'Section',
      },
      {
        label: 'Back to Top',
        value: '#top',
        description: 'Scroll smoothly to the top of the page',
        badge: 'Anchor',
      },
    ],
  },
]

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

const DEFAULT_CASE_STUDY_NAV_ITEMS = [
  {
    label: 'Nepalhotspot (Case Study)',
    value: '/projects/nepalhotspot',
    description: 'Nepalhotspot Website & Guide Platform',
    badge: 'Case Study',
  },
]

let caseStudyNavItems = [...DEFAULT_CASE_STUDY_NAV_ITEMS]
let hasFetchedCaseStudies = false
let fetchPromise = null
const listeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => listener(caseStudyNavItems))
}

function normalizeSlugForNav(rawSlug, title, idx) {
  const src = (rawSlug || title || `project-${idx + 1}`).trim().toLowerCase()
  const clean = src
    .replace(/^\/+|\/+$/g, '')
    .replace(/^projects\//, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return clean || `project-${idx + 1}`
}

export function setCaseStudyNavigationItems(caseStudies) {
  if (!Array.isArray(caseStudies)) return
  hasFetchedCaseStudies = true
  caseStudyNavItems = caseStudies.map((cs, idx) => {
    const slug = normalizeSlugForNav(cs.slug, cs.title, idx)
    return {
      label: `${cs.breadcrumbName || cs.title || slug} (Case Study)`,
      value: `/projects/${slug}`,
      description: cs.title || `/projects/${slug}`,
      badge: 'Case Study',
    }
  })
  notifyListeners()
}

export function ensureCaseStudyNavigationLoaded() {
  if (hasFetchedCaseStudies || fetchPromise) return
  fetchPromise = fetch(`${API_BASE}/api/case-studies`, { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data?.config?.caseStudies) {
        setCaseStudyNavigationItems(data.config.caseStudies)
      }
    })
    .catch(() => {
      // Keep default case study target if backend is unavailable.
    })
    .finally(() => {
      fetchPromise = null
    })
}

export function buildNavigationGroups(dynamicCaseStudyItems) {
  const pagesGroup = STATIC_SITE_NAVIGATION_GROUPS[0]
  const sectionsGroup = STATIC_SITE_NAVIGATION_GROUPS[1]
  const groups = [pagesGroup]
  if (dynamicCaseStudyItems.length > 0) {
    groups.push({
      group: 'Project Case Study Pages',
      items: dynamicCaseStudyItems,
    })
  }
  groups.push(sectionsGroup)
  return groups
}

export function useSiteNavigationGroups() {
  const [dynamicItems, setDynamicItems] = useState(caseStudyNavItems)

  useEffect(() => {
    listeners.add(setDynamicItems)
    ensureCaseStudyNavigationLoaded()
    return () => {
      listeners.delete(setDynamicItems)
    }
  }, [])

  return buildNavigationGroups(dynamicItems)
}
