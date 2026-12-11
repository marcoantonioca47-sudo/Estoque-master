import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return String(h);
}

export default function UpdateChecker() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(window.location.pathname, { cache: "no-store" });
        const html = await res.text();
        const h = hashStr(html);
        const last = localStorage.getItem("app_version_hash");
        if (!cancelled && last && last !== h) {
          setUpdateAvailable(true);
        }
        localStorage.setItem("app_version_hash", h);
      } catch (e) {}
    })();
    return () => { cancelled = true; };
  }, []);

  if (!updateAvailable) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md rounded-xl bg-emerald-600 text-white px-4 py-3 shadow-lg flex items-center justify-between gap-2 select-none">
      <span className="text-xs font-medium">Novo conteúdo disponível!</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => window.location.reload()}
          className="text-xs font-semibold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-md flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Recarregar
        </button>
        <button onClick={() => setUpdateAvailable(false)} className="p-1 hover:bg-white/20 rounded">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}