import { Flame, Shuffle } from 'lucide-react';
import { computeStreak, useProgress } from '@/entities/progress';
import { ALL_EXAMS, routes } from '@/shared/config/routes';
import { plural } from '@/shared/lib';
import { LinkButton } from '@/shared/ui';
import { ExamList } from '@/widgets/exam-list';
import styles from './home-page.module.css';

function greeting(hour: number): { hello: string; line: string } {
  if (hour < 5) return { hello: 'Доброй ночи, сова 🦉', line: 'Пять вопросов — и спать. Мозг доучит во сне.' };
  if (hour < 12) return { hello: 'Доброе утро ☀️', line: 'Утром запоминается лучше всего. Начнём с малого?' };
  if (hour < 18) return { hello: 'Привет 👋', line: '10 минут сейчас лучше, чем 3 часа в ночь перед экзаменом.' };
  return { hello: 'Добрый вечер 🌙', line: 'Короткий круг повторения перед сном — лучший лайфхак.' };
}

export function HomePage() {
  const { activeDays } = useProgress();
  const streak = computeStreak(activeDays);
  const { hello, line } = greeting(new Date().getHours());

  return (
    <div className={styles.page}>
      <section className={styles.intro}>
        <h1 className={styles.hello}>{hello}</h1>
        <p className={styles.line}>{line}</p>
        {streak > 0 && (
          <div className={styles.streak}>
            <Flame size={18} aria-hidden /> {streak} {plural(streak, 'день', 'дня', 'дней')} подряд — не сбивай серию!
          </div>
        )}
      </section>

      <ExamList />

      <LinkButton to={routes.study(ALL_EXAMS, 'mixed')} variant="soft" wide icon={<Shuffle size={18} />}>
        Микс по всем предметам
      </LinkButton>

      <footer className={styles.footer}>
        <p>Сделано для 2 ПИА · зимняя сессия 2026–2027</p>
        <p>Консультации — в 10:00 накануне экзамена. Прогресс хранится только на этом устройстве, сайт работает без интернета.</p>
      </footer>
    </div>
  );
}
