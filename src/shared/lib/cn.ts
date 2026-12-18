/** Склеивает CSS-классы, пропуская пустые: cn('a', ok && 'b'). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
