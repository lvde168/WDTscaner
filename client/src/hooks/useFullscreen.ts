import { useCallback, useEffect, useMemo, useState } from 'react';

function getFullscreenElement(): Element | null {
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
    msFullscreenElement?: Element | null;
  };

  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? doc.msFullscreenElement ?? null;
}

async function requestFullscreen(): Promise<void> {
  const element = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
    msRequestFullscreen?: () => Promise<void> | void;
  };

  if (document.fullscreenElement) {
    return;
  }

  if (element.requestFullscreen) {
    await element.requestFullscreen();
    return;
  }

  if (element.webkitRequestFullscreen) {
    await element.webkitRequestFullscreen();
    return;
  }

  if (element.msRequestFullscreen) {
    await element.msRequestFullscreen();
  }
}

async function exitFullscreen(): Promise<void> {
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void;
    msExitFullscreen?: () => Promise<void> | void;
  };

  if (doc.exitFullscreen) {
    await doc.exitFullscreen();
    return;
  }

  if (doc.webkitExitFullscreen) {
    await doc.webkitExitFullscreen();
    return;
  }

  if (doc.msExitFullscreen) {
    await doc.msExitFullscreen();
  }
}

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(getFullscreenElement()));
    sync();

    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync as EventListener);

    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync as EventListener);
    };
  }, []);

  useEffect(() => {
    const tryEnter = () => {
      void requestFullscreen().catch(() => undefined);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', tryEnter);
      window.removeEventListener('keydown', tryEnter);
    };

    window.addEventListener('pointerdown', tryEnter, { once: true });
    window.addEventListener('keydown', tryEnter, { once: true });

    return cleanup;
  }, []);

  const label = useMemo(() => (isFullscreen ? 'Exit Full' : 'Full'), [isFullscreen]);

  const toggleFullscreen = useCallback(async () => {
    if (getFullscreenElement()) {
      await exitFullscreen();
      return;
    }

    await requestFullscreen();
  }, []);

  return {
    isFullscreen,
    label,
    toggleFullscreen,
  };
}
