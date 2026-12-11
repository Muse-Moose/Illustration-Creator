import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { lazy, Suspense } from 'react'
import App from './App.tsx'

const Sheet = lazy(() => import('./dev/Sheet.tsx'))
const Parts = lazy(() => import('./dev/Parts.tsx'))
const q = new URLSearchParams(location.search)
const showSheet = import.meta.env.DEV && q.has('sheet')
const showParts = import.meta.env.DEV && q.has('parts')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showParts ? <Suspense><Parts /></Suspense> : showSheet ? <Suspense><Sheet /></Suspense> : <App />}
  </StrictMode>,
)
