import { useEffect, useState, useSyncExternalStore } from 'react';

// Phones held upright, and phones turned sideways.
const PHONE = '(max-width: 767px), (max-height: 480px) and (pointer: coarse)';

const watchPhone = (notify) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};
export const useIsPhone = () => useSyncExternalStore(watchPhone, () => window.matchMedia(PHONE).matches);

const watchOnline = (notify) => {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
};
export const useOnline = () => useSyncExternalStore(watchOnline, () => navigator.onLine);

export function useOpsWorker() {
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/ops-sw.js', { scope: '/ops' }).catch((err) => console.warn('Offline mode:', err.message));
  }, []);
}

// Android offers its install prompt once, early, so it is caught here.
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  window.dispatchEvent(new Event('ops-install-ready'));
});

export function useInstall() {
  const [ready, setReady] = useState(!!installPrompt);
  useEffect(() => {
    const update = () => setReady(!!installPrompt);
    window.addEventListener('ops-install-ready', update);
    return () => window.removeEventListener('ops-install-ready', update);
  }, []);
  return {
    installed: window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    isApple: /iphone|ipad|ipod/i.test(navigator.userAgent),
    prompt: ready
      ? async () => {
          await installPrompt.prompt();
          installPrompt = null;
          setReady(false);
        }
      : null,
  };
}
