import { Sparkles, X } from 'lucide-react';
import { useRef } from 'react';
import { VERSIONS } from '@/shared/config/version';
import styles from './app-footer.module.css';

/** Низ главной: номер версии, по нажатию окно «Что нового?». */
export function AppFooter() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <footer className={styles.footer}>
      <button type="button" className={styles.version} onClick={() => dialog.current?.showModal()}>
        <Sparkles size={15} aria-hidden /> Что нового? · Версия {VERSIONS[0].version}
      </button>
      <p>Экзамены 2 ПИА · работает без интернета</p>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="whats-new" onClick={(e) => e.target === dialog.current && close()}>
        <div className={styles.head}>
          <h2 id="whats-new">Что нового?</h2>
          <button type="button" className={styles.close} onClick={close} aria-label="Закрыть"><X size={20} /></button>
        </div>
        {VERSIONS.map((v) => (
          <section key={v.version} className={styles.release}>
            <h3>Версия {v.version} <span>{v.date}</span></h3>
            <ul>{v.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        ))}
      </dialog>
    </footer>
  );
}
