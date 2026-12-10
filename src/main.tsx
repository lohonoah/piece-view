import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './AppNew.tsx'
import { ErrorBoundary } from './ErrorBoundary'

// The static boot panel in index.html covers the window until the bundle has
// parsed; drop it before React takes the container.
document.getElementById('pv-boot')?.remove()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
