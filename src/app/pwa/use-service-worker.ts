import { useEffect } from 'react';
import { registerSW } from 'virtual:pwa-register';

/**
 * Офлайн-режим: service worker кладёт весь сайт (код, вопросы, шрифты) в кэш при первом заходе.
 * Новая версия скачивается в фоне и включается при следующем открытии.
 */
export function useServiceWorker() {
  useEffect(() => {
    if (import.meta.env.DEV) return;
    registerSW({ immediate: true });
  }, []);
}
