import { RotateCcw } from 'lucide-react';
import { resetProgress } from '@/entities/progress';
import { Button } from '@/shared/ui';

interface ResetProgressButtonProps {
  subjectName: string;
  questionIds: string[];
}

export function ResetProgressButton({ subjectName, questionIds }: ResetProgressButtonProps) {
  const handleClick = () => {
    if (window.confirm(`Удалить прогресс по предмету «${subjectName}»? Отменить будет нельзя.`)) {
      resetProgress(questionIds);
    }
  };
  return (
    <Button variant="ghost" wide icon={<RotateCcw size={16} />} onClick={handleClick}>
      Сбросить прогресс по предмету
    </Button>
  );
}
