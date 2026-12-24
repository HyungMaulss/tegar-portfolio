import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// components/Line.jsx takes the scribble over from the splash. If that ever fails, the page still opens.
setTimeout(() => {
  document.documentElement.classList.add('is-open', 'is-done')
  document.getElementById('splash')?.remove()
}, 6000)
