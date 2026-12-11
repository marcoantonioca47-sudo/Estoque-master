import { useEffect, useRef, useCallback } from "react";

// Pushes a location hash when a modal opens so the Android back button
// closes the modal instead of exiting the app.
export function useModalHash(open, setOpen, hash) {
  const openRef = useRef(open);
  openRef.current = open;
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;

  // Push a history entry (hash) when the modal opens
  useEffect(() => {
    if (open && window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Back button / hash change: close modal if hash no longer matches
  useEffect(() => {
    const onPop = () => {
      if (openRef.current && window.location.hash !== hash) {
        setOpenRef.current(false);
      }
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, [hash]);

  // Handler to pass to the modal's onOpenChange
  const handleOpenChange = useCallback((next) => {
    if (next) {
      setOpenRef.current(true);
    } else {
      setOpenRef.current(false);
      if (window.location.hash === hash) {
        window.history.back();
      }
    }
  }, [hash]);

  return handleOpenChange;
}