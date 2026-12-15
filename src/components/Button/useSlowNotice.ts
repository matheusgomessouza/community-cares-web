import { useEffect, useState } from "react";

export const SLOW_NOTICE_MS = 5_000;

/** True when `active` stays true for longer than `SLOW_NOTICE_MS`. */
export function useSlowNotice(active: boolean): boolean {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), SLOW_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  return slow;
}
