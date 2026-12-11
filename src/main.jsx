import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

if ('serviceWorker' in navigator) {\n  window.addEventListener('load', () => {\n    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch((error) => {\n      console.error('Falha ao registrar o service worker:', error);\n    });\n  });\n}\n\nReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)