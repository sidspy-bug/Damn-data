"use client";

import { useEffect, useMemo, useState } from "react";

interface Props {
  value: number;
  durationMs?: number;
}

export function AnimatedNumber({ value, durationMs = 700 }: Props) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const start = displayValue;
    const end = Number.isFinite(value) ? value : 0;
    const startTime = performance.now();

    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = start + (end - start) * eased;
      setDisplayValue(next);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs]);

  const pretty = useMemo(
    () => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(displayValue),
    [displayValue]
  );

  return <>{pretty}</>;
}
