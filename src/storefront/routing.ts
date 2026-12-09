export function navigate(hash: string): void {
  window.location.hash = hash
}

/**
 * Scrolls to a section on the landing page. If we are on another route we
 * return home first and wait for the layout to settle before scrolling.
 */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }

  navigate('#/')
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 160)
}

export function isLandingRoute(hash: string): boolean {
  return hash === '' || hash === '#/' || hash === '#'
}
