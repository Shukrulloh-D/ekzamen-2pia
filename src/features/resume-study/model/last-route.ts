import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { readJson, writeJson } from '@/shared/lib';

const KEY = 'ekz2pia-last-routes-v1';
/** Учебные страницы предмета: /study/:examId/…, /notes/:examId, /topic/:examId/… и т. д. */
const STUDY_PAGE = /^\/(study|notes|ticket|answers|test|topic)\/([^/]+)/;

type LastRoutes = Record<string, string>;

/** Запоминает последнюю учебную страницу каждого предмета (вызывается один раз в layout). */
export function useRememberStudyRoute() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const match = STUDY_PAGE.exec(pathname);
    if (!match) return;
    writeJson(KEY, { ...readJson<LastRoutes>(KEY, {}), [match[2]]: pathname + search });
  }, [pathname, search]);
}

/** Где человек остановился в этом предмете, или undefined, если ещё не занимался. */
export function lastStudyRoute(examId: string): string | undefined {
  return readJson<LastRoutes>(KEY, {})[examId];
}
