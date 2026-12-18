import { Search, X } from 'lucide-react';
import styles from './search-input.module.css';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function SearchInput({ value, onChange, placeholder }: SearchInputProps) {
  return (
    <label className={styles.wrap}>
      <Search size={18} className={styles.icon} aria-hidden />
      <input
        className={styles.input}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-label={placeholder}
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label="Очистить поиск">
          <X size={16} />
        </button>
      )}
    </label>
  );
}
