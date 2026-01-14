import { CheckInRecord } from '../types';

const STORAGE_KEY = 'snapcheck_records';

export const getRecords = (): CheckInRecord[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load records', error);
    return [];
  }
};

export const saveRecord = (record: CheckInRecord): void => {
  try {
    const current = getRecords();
    const updated = [record, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save record', error);
    alert('本地保存失败。存储空间可能已满（图片过大）。');
  }
};

export const clearRecords = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

// Helper to resize image before storage to avoid hitting LocalStorage quotas
export const compressImage = (base64Str: string, maxWidth = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scaleSize = maxWidth / img.width;
      const width = maxWidth;
      const height = img.height * scaleSize;

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve(base64Str);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(base64Str);
  });
};
