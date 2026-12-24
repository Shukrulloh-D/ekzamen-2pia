import { philosophers } from '../content/philosophers';

const people = philosophers.map(([name, pattern, years]) => ({
  name,
  years,
  // Имя целиком: «Мор», но не «Мораль», «Кун», но не «Кун-Фу-цзы».
  regex: new RegExp(`(?<![А-Яа-яЁё-])(?:${pattern})(?![А-Яа-яЁё-])`),
}));

export interface YearsPart {
  text: string;
  years?: string;
}

/**
 * Режет текст так, чтобы после первого упоминания каждого имени стояли годы жизни.
 * known — текст, который уже на экране: у кого годы показаны там, второй раз их не пишем.
 */
export function splitByYears(text: string, known = ''): YearsPart[] {
  const marks = people
    .flatMap(({ regex, years }) => {
      const found = regex.exec(text);
      return found && !regex.test(known) ? [{ at: found.index + found[0].length, years }] : [];
    })
    .sort((a, b) => a.at - b.at);

  const parts: YearsPart[] = [];
  let from = 0;
  for (const { at, years } of marks) {
    parts.push({ text: text.slice(from, at), years });
    from = at;
  }
  if (from < text.length) parts.push({ text: text.slice(from) });
  return parts;
}
