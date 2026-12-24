import { CircleHelp, Layers, ListChecks, Play, X, Zap } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import styles from './app-help.module.css';

const STEPS: Array<{ icon: ReactNode; title: string; text: string }> = [
  { icon: <Play size={18} />, title: 'Учить', text: 'Жми и отвечай, по 20 вопросов за подход. Сразу видно ответ и почему так. Где ошибся, вопрос вернётся.' },
  { icon: <Layers size={18} />, title: 'Темы', text: 'Прочитай ответы по одной теме, потом проверь себя. Так запоминается быстрее, чем всё подряд.' },
  { icon: <Zap size={18} />, title: 'Шпаргалка', text: 'Кто что сказал, что с чем не перепутать. Пробеги глазами перед экзаменом.' },
  { icon: <ListChecks size={18} />, title: 'Пробный тест', text: 'Без подсказок, в конце оценка и разбор ошибок.' },
];

/** Кнопка «?» в шапке и короткая инструкция, как пользоваться сайтом. */
export function AppHelp() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => dialog.current?.showModal()} aria-label="Как пользоваться">
        <CircleHelp size={20} />
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className={styles.head}>
          <h2>Как тут учиться</h2>
          <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>
        <ul className={styles.list}>
          {STEPS.map((step) => (
            <li key={step.title}>
              <span className={styles.icon}>{step.icon}</span>
              <div>
                <b>{step.title}</b>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className={styles.note}>Вопрос выучен, когда ты верно ответил на него в двух разных подходах.</p>
      </dialog>
    </>
  );
}
