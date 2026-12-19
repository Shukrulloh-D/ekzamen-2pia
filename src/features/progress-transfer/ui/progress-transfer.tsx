import { Download, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { getActivity, getProgress, parseProgress, replaceActivity, replaceProgress, serializeProgress } from '@/entities/progress';
import { Button, Card } from '@/shared/ui';
import styles from './progress-transfer.module.css';

/** Перенос прогресса на другое устройство: скачать файл JSON и загрузить его там. */
export function ProgressTransfer() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const exportFile = () => {
    const blob = new Blob([serializeProgress(getProgress().records, getActivity())], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ekzamen-2pia-progress-${new Date().toLocaleDateString('sv-SE')}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    setMessage('Файл скачан. Открой сайт на другом устройстве и нажми «Загрузить».');
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { records, activity } = parseProgress(await file.text());
      const count = Object.keys(records).length;
      if (!window.confirm(`Заменить прогресс на этом устройстве данными из файла (${count} вопросов)?`)) return;
      replaceProgress(records);
      if (activity) replaceActivity({ days: activity.days ?? {}, tests: activity.tests ?? [], favorites: activity.favorites ?? [] });
      setMessage(`Готово: загружен прогресс по ${count} вопросам.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось прочитать файл.');
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <Card className={styles.card}>
      <h2 className={styles.title}>Перенос прогресса</h2>
      <p className={styles.text}>Прогресс хранится только на этом устройстве. Чтобы продолжить на другом, перенеси его файлом.</p>
      <div className={styles.row}>
        <Button variant="soft" icon={<Download size={18} />} onClick={exportFile}>Скачать</Button>
        <Button variant="soft" icon={<Upload size={18} />} onClick={() => fileInput.current?.click()}>Загрузить</Button>
      </div>
      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
      {message && <p className={styles.message}>{message}</p>}
    </Card>
  );
}
