export function getTema() {
  return document.documentElement.classList.contains("dark") ? "escuro" : "claro";
}

export function aplicarTema(escuro) {
  const root = document.documentElement;
  if (escuro) root.classList.add("dark");
  else root.classList.remove("dark");
  try {
    localStorage.setItem("theme", escuro ? "dark" : "light");
  } catch (e) {}
}

export function toggleTema() {
  aplicarTema(getTema() !== "escuro");
}