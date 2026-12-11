import React from 'react'
import ReactDOM from 'react-dom/client'

// A tela inicial permanece visível até que os módulos do aplicativo carreguem
// e o React consiga montar a interface. Erros de importação também são tratados.
function showBootError(error) {
  const root = document.getElementById('root')
  if (!root) return
  const detail = String(error?.message || error || 'Falha desconhecida ao iniciar').slice(0, 220)
  root.innerHTML = `
    <main style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:28px;font-family:system-ui;text-align:center;background:#f8fafc;color:#0f172a">
      <div style="max-width:380px">
        <div style="font-size:22px;font-weight:800;margin-bottom:10px">Não foi possível abrir o Estoque Master</div>
        <p style="font-size:14px;line-height:1.55">Seus produtos e movimentações continuam salvos. A inicialização falhou, mas você pode tentar novamente sem perder seus dados.</p>
        <button id="boot-retry" style="padding:13px 22px;border:0;border-radius:12px;background:#059669;color:white;font-weight:700">Tentar novamente</button>
        <p style="margin-top:14px;font-size:11px;color:#64748b;word-break:break-word">Detalhe: ${detail.replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}</p>
      </div>
    </main>`
  document.getElementById('boot-retry')?.addEventListener('click', () => {
    const url = new URL(window.location.href)
    url.searchParams.set('reiniciar', String(Date.now()))
    window.location.replace(url.toString())
  })
}

async function startApp() {
  const rootElement = document.getElementById('root')
  if (!rootElement) throw new Error('Elemento principal da página não encontrado')

  // Não força recargas nem depende de cache/service worker antigo.
  // Remove registros antigos em segundo plano; a versão atual funciona online.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
      .catch((error) => console.warn('Não foi possível remover cache antigo:', error))
  }

  const timeout = new Promise((_, reject) => {
    window.setTimeout(() => reject(new Error('Os arquivos do aplicativo demoraram para carregar. Verifique a conexão e tente novamente.')), 20000)
  })

  const loadApp = async () => {
    await import('@/index.css')
    const { default: App } = await import('@/App.jsx')
    ReactDOM.createRoot(rootElement).render(<App />)
  }

  await Promise.race([loadApp(), timeout])
}

startApp().catch((error) => {
  console.error('Falha crítica ao iniciar Estoque Master:', error)
  showBootError(error)
})
