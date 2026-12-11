import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Loader2, Mic } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Assistente() {
  const [mensagens, setMensagens] = useState([
    { role: "ia", texto: "Olá! Pergunte sobre suas vendas, estoque ou clientes. Ex.: 'Quanto vendi este mês?' ou 'Quem está devendo?'" },
  ]);
  const [pergunta, setPergunta] = useState("");
  const [loading, setLoading] = useState(false);
  const [gravando, setGravando] = useState(false);
  const endRef = useRef(null);
  const recRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens, loading]);

  const alternarVoz = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Reconhecimento de voz não é suportado neste navegador. Use o Chrome.");
      return;
    }
    if (gravando) {
      recRef.current?.stop();
      return;
    }
    const rec = new SR();
    rec.lang = "pt-BR";
    rec.continuous = true;
    rec.interimResults = true;
    let finalTexto = "";
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalTexto += r[0].transcript;
        else interim += r[0].transcript;
      }
      setPergunta((finalTexto + interim).trim());
    };
    rec.onerror = (e) => {
      setGravando(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        alert("Permita o acesso ao microfone nas configurações do navegador.");
      }
    };
    rec.onend = () => setGravando(false);
    recRef.current = rec;
    rec.start();
    setGravando(true);
  };

  const perguntar = async (e) => {
    e?.preventDefault();
    const q = pergunta.trim();
    if (!q || loading) return;
    setMensagens((m) => [...m, { role: "eu", texto: q }]);
    setPergunta("");
    setLoading(true);
    try {
      const res = await base44.functions.invoke("aiAssistente", { pergunta: q });
      setMensagens((m) => [...m, { role: "ia", texto: res.data.resposta }]);
    } catch (err) {
      setMensagens((m) => [...m, { role: "ia", texto: "Não consegui responder agora. Tente novamente." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-emerald-600" />
        <div>
          <h1 className="text-xl font-bold tracking-tight">Assistente IA</h1>
          <p className="text-xs text-muted-foreground">Pergunte sobre seus dados</p>
        </div>
      </header>

      <div className="space-y-3 pb-4">
        {mensagens.map((m, i) => (
          <div key={i} className={`flex ${m.role === "eu" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap ${
                m.role === "eu" ? "bg-emerald-600 text-white" : "bg-muted text-foreground"
              }`}
            >
              {m.texto}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl px-3.5 py-2.5 text-sm flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Pensando...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={perguntar} className="sticky bottom-20 flex gap-2 bg-background py-2 -mx-1">
        <Input
          value={pergunta}
          onChange={(e) => setPergunta(e.target.value)}
          placeholder="Digite sua pergunta..."
          className="flex-1 h-11"
        />
        <Button
          type="button"
          size="icon"
          onClick={alternarVoz}
          className={`h-11 w-11 ${gravando ? "bg-red-600 hover:bg-red-700 animate-pulse" : "bg-emerald-600 hover:bg-emerald-700"}`}
        >
          <Mic className="w-4 h-4" />
        </Button>
        <Button
          type="submit"
          size="icon"
          disabled={loading || !pergunta.trim()}
          className="h-11 w-11 bg-emerald-600 hover:bg-emerald-700"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}