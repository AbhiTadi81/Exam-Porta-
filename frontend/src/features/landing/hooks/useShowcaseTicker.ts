import { useCallback, useState } from 'react';

export function useShowcaseTicker() {
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);

  const toggleManualPause = useCallback(() => {
    setIsManuallyPaused((prev) => !prev);
  }, []);

  return {
    isManuallyPaused,
    isPaused: isManuallyPaused,
    toggleManualPause,
  };
}
