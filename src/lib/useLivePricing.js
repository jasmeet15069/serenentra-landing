import { useEffect, useState } from 'react'
import { pricing as builtIn } from '../content'

/**
 * Pricing as set in the Jaxvora admin panel (admin.jaxvora.online → Serenentra), read through this site's own
 * /api/site-config rewrite (vercel.json). Until it answers, or if it cannot be reached, the built-in values in
 * content.js are shown, so the section never renders empty.
 */
const okTier = (t) => t && typeof t.key === 'string' && typeof t.name === 'string' && Array.isArray(t.includes)
  && (t.priceMonthly === null || Number.isFinite(t.priceMonthly))

export function fromLive(live, base = builtIn) {
  const p = live && live.pricing
  if (!p || !Array.isArray(p.tiers) || !p.tiers.length || !p.tiers.every(okTier) || !Number.isFinite(p.annualMultiplier)) return base
  return {
    ...base,
    annualMultiplier: p.annualMultiplier,
    annualDiscountLabel: p.annualDiscountLabel || '',
    note: typeof p.note === 'string' ? p.note : base.note,
    tiers: p.tiers.map((t) => {
      const was = base.tiers.find((b) => b.key === t.key)
      return {
        key: t.key, name: t.name, target: t.target || '', priceMonthly: t.priceMonthly, featured: Boolean(t.featured), includes: t.includes,
        cta: { label: t.ctaLabel || (was && was.cta.label) || 'Get Started', href: (was && was.cta.href) || '#demo' },
      }
    }),
  }
}

// One request per page view, shared by every component that shows a price.
let request = null
const load = () => (request ||= fetch('/api/site-config', { headers: { Accept: 'application/json' } })
  .then((r) => (r.ok ? r.json() : null)).then((live) => fromLive(live)).catch(() => builtIn))

export default function useLivePricing() {
  const [pricing, setPricing] = useState(builtIn)
  useEffect(() => {
    let alive = true
    load().then((p) => { if (alive) setPricing(p) })
    return () => { alive = false }
  }, [])
  return pricing
}
