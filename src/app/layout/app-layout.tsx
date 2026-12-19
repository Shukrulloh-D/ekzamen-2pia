import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useRememberStudyRoute } from '@/features/resume-study';
import { AppFooter } from '@/widgets/app-footer';
import { AppHeader } from '@/widgets/app-header';
import styles from './app-layout.module.css';

export function AppLayout() {
  const { pathname } = useLocation();
  useRememberStudyRoute();
  // Новая страница — открываем её с начала.
  // Фигурные скобки важны: в новых браузерах scrollTo возвращает Promise, а эффект должен вернуть функцию или ничего.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        <Outlet />
      </main>
      <AppFooter />
    </>
  );
}
