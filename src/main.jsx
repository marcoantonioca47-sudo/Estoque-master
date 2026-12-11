import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Remove o service worker antigo e força uma única recarga se esta página
// ainda tiver sido aberta sob controle dele. Isso evita continuar usando HTML
// e bundles antigos no ícone instalado do iPhone.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    const hadController = Boolean(navigator.serviceWorker.controller)
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map((registration) => registration.unregister()))
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.filter((key) => key.startsWith('estoque-master-')).map((key) => caches.delete(key)))
      }
      if (hadController && sessionStorage.getItem('estoque-master-cache-reloaded') !== '1') {
        sessionStorage.setItem('estoque-master-cache-reloaded', '1')
        window.location.reload()
        return
      }
      sessionStorage.removeItem('estoque-master-cache-reloaded')
    } catch (error) {
      console.error('Falha ao limpar cache antigo:', error)
    }
  })
}

try {
  ReactDOM.createRoot(document.getElementById('root')).render(<App />)
} catch (error) {
  console.error('Falha ao iniciar Estoque Master:', error)
  const root = document.getElementById('root')
  if (root) root.innerHTML = '<main style="font-family:system-ui;padding:32px;text-align:center"><h1>Não foi possível abrir o Estoque Master</h1><p>Seus dados continuam salvos. Atualize a página para tentar novamente.</p><button onclick="location.reload()" style="padding:12px 20px;border-radius:12px;background:#059669;color:white">Recarregar aplicativo</button></main>'
}
