import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { lazy, Suspense } from 'react'
import App from './App.tsx'

const Sheet = lazy(() => import('./dev/Sheet.tsx'))
const showSheet = import.meta.env.DEV && new URLSearchParams(location.search).has('sheet')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showSheet ? <Suspense><Sheet /></Suspense> : <App />}
  </StrictMode>,
)
