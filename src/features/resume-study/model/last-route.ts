import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { readJson, writeJson } from '@/shared/lib';

const KEY = 'ekz2pia-last-route-v1';
/** Какие страницы считаются «местом обучения», куда можно вернуться. */
const STUDY_PAGES = /^\/(study|notes|ticket|answers|test|topic)\//;

/** Запоминает последнюю учебную страницу (вызывается один раз в layout). */
export function useRememberStudyRoute() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    if (STUDY_PAGES.test(pathname)) writeJson(KEY, pathname + search);
  }, [pathname, search]);
}

/** Последняя учебная страница или undefined, если человек ещё не занимался. */
export function lastStudyRoute(): string | undefined {
  return readJson<string | undefined>(KEY, undefined);
}
