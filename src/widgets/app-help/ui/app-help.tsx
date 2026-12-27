import { BookOpen, Brain, CircleHelp, ListChecks, Mic, Target, X } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import styles from './app-help.module.css';

const STEPS: Array<{ icon: ReactNode; title: string; text: string }> = [
  { icon: <Target size={18} />, title: 'Выбери предмет', text: 'Наверху часы до ближайшего экзамена. Ниже предметы: жми «Начать», а потом «Продолжить».' },
  { icon: <Brain size={18} />, title: 'Учить', text: 'Сайт сам решает, что показать. Ответил и честно оценил себя — сложное вернётся скорее, лёгкое позже.' },
  { icon: <ListChecks size={18} />, title: 'Тест', text: 'Все вопросы, случайные или номера от и до. Можно взять только ошибки или избранные. Ответ сразу или в конце, как на экзамене.' },
  { icon: <BookOpen size={18} />, title: 'Все ответы', text: 'Все вопросы с правильным вариантом и объяснением простыми словами. Просто листай.' },
  { icon: <Mic size={18} />, title: 'Расскажи сам', text: 'Открой вопрос и попробуй ответить вслух, не подглядывая. Потом сверь — так запоминается лучше всего.' },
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
        <p className={styles.note}>Прогресс хранится на твоём телефоне. Сайт работает и без интернета.</p>
      </dialog>
    </>
  );
}
