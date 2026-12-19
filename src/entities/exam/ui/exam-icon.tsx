import { Code2, Database, Globe, Landmark, type LucideIcon } from 'lucide-react';
import type { ExamId } from '../model/types';

const ICONS: Record<ExamId, LucideIcon> = {
  philosophy: Landmark,
  programming: Code2,
  web: Globe,
  databases: Database,
};

interface ExamIconProps {
  examId: ExamId;
  size?: number;
}

export function ExamIcon({ examId, size = 22 }: ExamIconProps) {
  const Icon = ICONS[examId];
  return <Icon size={size} strokeWidth={2.2} aria-hidden />;
}
