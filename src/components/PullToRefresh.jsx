import { useEffect, useRef, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";

export default function PullToRefresh({ onRefresh, children }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const pullRef = useRef(0);
  const threshold = 70;

  useEffect(() => {
    const onStart = (e) => {
      if (window.scrollY <= 0) startY.current = e.touches[0].clientY;
      else startY.current = null;
    };
    const onMove = (e) => {
      if (startY.current === null || refreshing) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0) {
        pullRef.current = Math.min(dy * 0.5, threshold + 30);
        setPull(pullRef.current);
      }
    };
    const onEnd = async () => {
      if (pullRef.current >= threshold && !refreshing) {
        setRefreshing(true);
        pullRef.current = 0;
        setPull(0);
        try {
          await onRefresh();
        } finally {
          setRefreshing(false);
        }
      } else {
        setPull(0);
        pullRef.current = 0;
      }
      startY.current = null;
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [refreshing, onRefresh]);

  return (
    <div className="relative">
      <div className="flex justify-center items-end overflow-hidden" style={{ height: refreshing ? 44 : pull }}>
        {refreshing ? (
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mb-2" />
        ) : pull > 5 ? (
          <RefreshCw
            className="w-5 h-5 text-emerald-600 mb-2"
            style={{ transform: `rotate(${pull * 3}deg)`, opacity: Math.min(pull / threshold, 1) }}
          />
        ) : null}
      </div>
      {children}
    </div>
  );
}