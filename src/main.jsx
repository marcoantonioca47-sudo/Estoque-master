import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Remove o service worker experimental anterior para evitar HTML antigo em cache.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map((registration) => registration.unregister()))
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.filter((key) => key.startsWith('estoque-master-')).map((key) => caches.delete(key)))
      }
    } catch (error) {
      console.error('Falha ao limpar cache antigo:', error)
    }
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
