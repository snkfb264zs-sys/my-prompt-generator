import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './Studio.jsx'
import AccessGate from './AccessGate.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AccessGate><App /></AccessGate>
  </StrictMode>,
)
