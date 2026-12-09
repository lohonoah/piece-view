import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { error: Error | null }

/**
 * Catches render-time crashes so a single broken piece never blanks the store.
 * The detail block is only rendered in development builds.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Piece View stopped this view:', error, info.componentStack)
  }

  render() {
    const { error } = this.state

    if (!error) return this.props.children

    return (
      <div className="pv-error" role="alert">
        <div className="pv-error__panel">
          <p className="pv-eyebrow">Something slipped</p>
          <h1>This view did not load</h1>
          <p>
            The rest of the store is fine. Reload the page to pick up where you left off — your bag
            and wishlist are saved.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                window.location.hash = '#/'
                window.location.reload()
              }}
            >
              Back to the store
            </button>
          </div>
          {import.meta.env.DEV && <pre className="pv-error__detail">{error.message}</pre>}
        </div>
      </div>
    )
  }
}
