import { Star } from 'lucide-react';
import { toggleFavorite, useActivity } from '@/entities/progress';
import { cn } from '@/shared/lib';
import styles from './favorite-button.module.css';

/** Звёздочка «в избранное». Избранные можно потом прогнать отдельным тестом. */
export function FavoriteButton({ questionId, withLabel }: { questionId: string; withLabel?: boolean }) {
  const { favorites } = useActivity();
  const active = favorites.includes(questionId);
  return (
    <button
      type="button"
      className={cn(styles.button, active && styles.active)}
      onClick={() => toggleFavorite(questionId)}
      aria-pressed={active}
      aria-label={active ? 'Убрать из избранного' : 'В избранное'}
    >
      <Star size={18} fill={active ? 'currentColor' : 'none'} />
      {withLabel && <span>{active ? 'В избранном' : 'В избранное'}</span>}
    </button>
  );
}
