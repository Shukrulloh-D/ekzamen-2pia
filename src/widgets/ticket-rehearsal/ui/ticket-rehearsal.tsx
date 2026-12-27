import { Dices, Eye, KeyRound, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { examStartMs, findExam } from '@/entities/exam';
import { gradeQuestion, type Grade } from '@/entities/progress';
import { AnswerBody, KeyPoints, type TradItem } from '@/entities/question';
import { GradeButtons } from '@/features/grade-answer';
import { cn, shuffle } from '@/shared/lib';
import { Button, Card } from '@/shared/ui';
import styles from './ticket-rehearsal.module.css';

const PREP_SECONDS = 20 * 60;

/**
 * Билет: два вопроса из разных разделов (программирование: VB + C++, БД: два случайных раздела из восьми)
 * + задача без номера, если задачи есть.
 */
function drawTicket(questions: TradItem[]): TradItem[] {
  const theory = questions.filter((q) => q.n);
  const tasks = questions.filter((q) => !q.n);
  const parts = shuffle([...new Set(theory.map((q) => q.part))]).slice(0, 2);
  let picked = parts.map((part) => shuffle(theory.filter((q) => q.part === part))[0]);
  if (picked.length < 2) picked = shuffle(theory).slice(0, 2);
  picked.sort((a, b) => (a.n ?? 0) - (b.n ?? 0));
  if (tasks.length) picked.push(shuffle(tasks)[0]);
  return picked;
}

/** Репетиция экзамена: вытянул билет → 20 минут на листок → рассказал → сверился. */
export function TicketRehearsal({ questions }: { questions: TradItem[] }) {
  const [ticket, setTicket] = useState(() => drawTicket(questions));
  const [revealed, setRevealed] = useState(false);
  const [hinted, setHinted] = useState(false);
  const [left, setLeft] = useState(PREP_SECONDS);
  const [graded, setGraded] = useState<Record<string, Grade>>({});

  useEffect(() => {
    if (revealed) return;
    const timer = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
  }, [revealed, ticket]);

  const redraw = () => {
    setTicket(drawTicket(questions));
    setRevealed(false);
    setHinted(false);
    setLeft(PREP_SECONDS);
    setGraded({});
    window.scrollTo({ top: 0 });
  };

  const grade = (id: string, value: Grade) => {
    const exam = findExam(questions[0]?.examId);
    gradeQuestion([id], value, exam && examStartMs(exam));
    setGraded((g) => ({ ...g, [id]: value }));
  };

  return (
    <div className={styles.rehearsal}>
      <Card className={styles.ticket}>
        <div className={styles.ticketHead}>
          <span className={styles.ticketTitle}>🎫 Билет</span>
          <span className={cn(styles.timer, left < 0 && styles.over)}><Timer size={18} aria-hidden /> {formatTime(left)}</span>
        </div>
        <p className={styles.hint}>
          20 минут пишешь на листке план, определения и код. Потом рассказываешь вслух, как на экзамене, и только после этого открываешь ответы.
        </p>
        <ol className={styles.questions}>
          {ticket.map((q) => (
            <li key={q.id}>
              {q.q} <span className={styles.num}>({q.n ? `№ ${q.n}` : 'для практики, в списке вопросов её нет'})</span>
              {hinted && !revealed && q.points && <div className={styles.points}><KeyPoints points={q.points} /></div>}
            </li>
          ))}
        </ol>
        <div className={styles.actions}>
          {!revealed && !hinted && ticket.some((q) => q.points) && (
            <Button wide variant="soft" icon={<KeyRound size={18} />} onClick={() => setHinted(true)}>Подсказка: опорные слова</Button>
          )}
          {!revealed && <Button wide icon={<Eye size={18} />} onClick={() => setRevealed(true)}>Показать ответы</Button>}
          <Button wide variant="soft" icon={<Dices size={18} />} onClick={redraw}>Другой билет</Button>
        </div>
      </Card>

      {revealed && ticket.map((q, i) => (
        <Card key={q.id} className={styles.answer}>
          <h2 className={styles.answerTitle}>{i + 1}. {q.q}</h2>
          <AnswerBody question={q} />
          {graded[q.id] ? (
            <p className={styles.saved}>Оценка сохранена ✓</p>
          ) : (
            <GradeButtons onGrade={(value) => grade(q.id, value)} />
          )}
        </Card>
      ))}
    </div>
  );
}

function formatTime(seconds: number): string {
  const abs = Math.abs(seconds);
  const mm = String(Math.floor(abs / 60)).padStart(2, '0');
  const ss = String(abs % 60).padStart(2, '0');
  return `${seconds < 0 ? '−' : ''}${mm}:${ss}`;
}
