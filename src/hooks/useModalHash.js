import { useEffect, useRef, useCallback } from "react";

// Keeps modal history in a query parameter so it does not overwrite the
// HashRouter route. This preserves back-button behavior on static hosting.
export function useModalHash(open, setOpen, hash) {
  const openRef = useRef(open);
  openRef.current = open;
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;
  const modalKey = hash.replace(/^#/, "");

  useEffect(() => {
    if (open) {
      const url = new URL(window.location.href);
      if (url.searchParams.get("modal") !== modalKey) {
        url.searchParams.set("modal", modalKey);
        window.history.pushState(null, "", url);
      }
    }
  }, [open, modalKey]);

  useEffect(() => {
    const onPop = () => {
      const url = new URL(window.location.href);
      if (openRef.current && url.searchParams.get("modal") !== modalKey) {
        setOpenRef.current(false);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [modalKey]);

  const handleOpenChange = useCallback((next) => {
    if (next) {
      setOpenRef.current(true);
    } else {
      setOpenRef.current(false);
      const url = new URL(window.location.href);
      if (url.searchParams.get("modal") === modalKey) {
        window.history.back();
      }
    }
  }, [modalKey]);

  return handleOpenChange;
}
