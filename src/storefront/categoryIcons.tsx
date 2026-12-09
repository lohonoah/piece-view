import { createElement } from 'react'
import {
  CircleDot,
  Crown,
  FlaskConical,
  Gem,
  Layers,
  LayoutGrid,
  Link2,
  Package,
  Ruler,
  Scissors,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/**
 * Category names come from the catalogue table, so matching is keyword based
 * instead of an exact map — a category an admin invents tomorrow still gets a
 * sensible mark. Order matters: the most specific patterns are tested first.
 */
const RULES: Array<[RegExp, LucideIcon]> = [
  [/instal|styling|tool/, Scissors],
  [/bundle/, Layers],
  [/closure/, CircleDot],
  [/frontal/, Gem],
  [/extension|attachment/, Link2],
  [/synthetic/, Sparkles],
  [/care|maintenance|shampoo|condition/, FlaskConical],
  [/texture|length/, Ruler],
  [/accessor|clip|edge|gift/, Package],
  [/wig/, Crown],
]

function categoryIcon(name?: string | null): LucideIcon {
  if (!name) return LayoutGrid
  const key = name.toLowerCase()
  if (key === 'all' || key.startsWith('all ')) return LayoutGrid
  for (const [pattern, icon] of RULES) {
    if (pattern.test(key)) return icon
  }
  return Sparkles
}

export function CategoryIcon({
  name,
  size = 13,
  className,
}: {
  name?: string | null
  size?: number
  className?: string
}) {
  // createElement keeps the icon component stable; JSX with a dynamic tag would
  // recreate the component on every render and lose its identity.
  return createElement(categoryIcon(name), {
    size,
    strokeWidth: 1.7,
    className,
    'aria-hidden': true,
  })
}
