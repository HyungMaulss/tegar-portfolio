import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// components/Hero.jsx opens the page and takes the frame over from the splash. If that ever fails, the page still opens.
setTimeout(() => {
  document.documentElement.classList.add('is-open')
  document.getElementById('splash')?.remove()
}, 6000)
