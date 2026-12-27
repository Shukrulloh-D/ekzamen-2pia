import {
  BookOpen,
  CalendarDays,
  Flame,
  GraduationCap,
  CircleAlert,
  Layers,
  ListChecks,
  Lightbulb,
  MapPin,
  Repeat,
  ScrollText,
  Sparkles,
  Ticket,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Link, Navigate } from "react-router";
import {
  daysUntil,
  ExamIcon,
  formatExamDate,
  useExamParam,
  type Exam,
} from "@/entities/exam";
import { computeStats, useProgress } from "@/entities/progress";
import { getBasics, getCheats, getQuestions, getQuizThemes } from "@/entities/question";
import { ResetProgressButton } from "@/features/reset-progress";
import { CRAM_SESSION_SIZE } from "@/features/study-queue";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib";
import {
  Card,
  EmptyState,
  PageHeader,
  ProgressBar,
  StatGrid,
} from "@/shared/ui";
import styles from "./exam-page.module.css";

interface Action {
  to: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  disabled?: boolean;
}

function actionsFor(exam: Exam, mistakes: number, hasQuiz: boolean): Action[] {
  const id = exam.id;
  const mistakesAction: Action = {
    to: routes.study(id, "mistakes"),
    icon: Repeat,
    title: `Ошибки (${mistakes})`,
    hint: mistakes ? "Вопросы, где ты ошибся. Добей их" : "Ошибок пока нет, красава",
    disabled: mistakes === 0,
  };
  if (exam.type === "test") {
    return [
      {
        to: routes.study(id, "smart"),
        icon: Sparkles,
        title: "Учить",
        hint: "По 20 вопросов за раз. Ошибся — вопрос будет попадаться чаще, ответил верно — реже",
      },
      {
        to: routes.testSetup(id),
        icon: ListChecks,
        title: "Тест",
        hint: "Сам выбираешь, сколько вопросов и какие. Обычно 20 норм — выбрал и ебашишь",
      },
      {
        to: routes.answers(id),
        icon: ScrollText,
        title: "Все ответы",
        hint: "Все вопросы сразу с правильными ответами. Листай или ищи по слову",
      },
      mistakesAction,
    ];
  }
  return [
    {
      to: routes.notes(id),
      icon: BookOpen,
      title: "Конспект",
      hint: "Что написать на листке, а под кнопкой объяснение с нуля",
    },
    ...(hasQuiz
      ? [
          {
            to: routes.speedrun(id),
            icon: Zap,
            title: "Спидран",
            hint: "Короткие тесты с объяснениями по каждому вопросу",
          },
        ]
      : []),
    {
      to: routes.study(id, "smart"),
      icon: Layers,
      title: "Расскажи сам",
      hint: "Вспомни ответ по опорным словам, потом открой и сверь",
    },
    {
      to: routes.ticket(id),
      icon: Ticket,
      title: "Билет",
      hint: "Как на экзамене: тянешь билет, 20 минут пишешь, рассказываешь",
    },
    ...(hasQuiz && mistakes === 0 ? [] : [mistakesAction]),
  ];
}

export function ExamPage() {
  const exam = useExamParam();
  const progress = useProgress();
  if (!exam) return <Navigate to={routes.home()} replace />;

  const questions = getQuestions(exam.id);
  const ids = questions.map((q) => q.id);
  const stats = computeStats(ids, progress);

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader
        title={exam.name}
        backTo={routes.home()}
        icon={<ExamIcon examId={exam.id} size={24} />}
        subtitle={exam.type === "test" ? "Тест" : "Билеты"}
      />

      <Card className={styles.info}>
        <div className={styles.facts}>
          <span>
            <CalendarDays size={16} aria-hidden /> {formatExamDate(exam)},{" "}
            {exam.time}
          </span>
          <span>
            <MapPin size={16} aria-hidden /> {exam.room}
          </span>
        </div>
        <ProgressBar value={stats.mastery} label="Освоено" />
        <StatGrid
          items={[
            { value: stats.total, label: "вопросов" },
            { value: stats.learned, label: "выучено" },
            { value: `${stats.mastery}%`, label: "освоено" },
          ]}
        />
      </Card>

      {questions.length === 0 ? (
        <EmptyState emoji="🗂️" title="Вопросов пока нет">
          Как только появится список вопросов, они окажутся здесь.
        </EmptyState>
      ) : (
        <>
          {questions.length < 5 && (
            <p className={styles.warn}>
              <CircleAlert size={16} aria-hidden /> Пока тут только пример.
              Настоящие вопросы добавим, как только будет список.
            </p>
          )}
          {/* Билеты вслепую по карточкам новичку не помогут: до последнего дня пусть идёт спидран. */}
          {daysUntil(exam) >= 0 && daysUntil(exam) <= (exam.type === "trad" ? 1 : 3) && (
            <Link to={routes.study(exam.id, "cram")} className={styles.cram}>
              <Flame size={22} aria-hidden />
              <span>
                <b>Последний день</b>
                <span className={styles.cramHint}>
                  {CRAM_SESSION_SIZE} самых важных: ошибки, слабые и давно не
                  повторённые
                </span>
              </span>
            </Link>
          )}
          <nav className={styles.actions} aria-label="Режимы подготовки">
            {actionsFor(exam, stats.mistakes, getQuizThemes(exam.id).length > 0).map(
              (action) => (
                <Link
                  key={action.title}
                  to={action.to}
                  className={cn(
                    styles.action,
                    action.disabled && styles.disabled,
                  )}
                  aria-disabled={action.disabled || undefined}
                >
                  <span className={styles.actionIcon}>
                    <action.icon size={22} aria-hidden />
                  </span>
                  <span className={styles.actionTitle}>{action.title}</span>
                  <span className={styles.actionHint}>{action.hint}</span>
                </Link>
              ),
            )}
          </nav>
          {getBasics(exam.id).length > 0 && (
            <Link to={routes.basics(exam.id)} className={styles.cheats}>
              <GraduationCap size={22} aria-hidden />
              <span>
                <b>С нуля</b>
                <span className={styles.cramHint}>
                  Ничего не знаешь по предмету? Начни отсюда, всё по порядку
                </span>
              </span>
            </Link>
          )}
          {getCheats(exam.id).length > 0 && (
            <Link to={routes.cheats(exam.id)} className={styles.cheats}>
              <Lightbulb size={22} aria-hidden />
              <span>
                <b>Шпаргалка</b>
                <span className={styles.cramHint}>
                  {exam.id === "philosophy"
                    ? "Кто что сказал, кто когда жил и что легко перепутать"
                    : "Самое важное коротко и что легко перепутать"}
                </span>
              </span>
            </Link>
          )}
        </>
      )}

      <ResetProgressButton subjectName={exam.name} questionIds={ids} />
    </div>
  );
}
