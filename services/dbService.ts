
import { Pharmacist } from '../types';

const STORAGE_KEY = 'pharmacists_sqlite_db';

/**
 * Service simulant une base de données SQLite sur mobile
 * Utilise localStorage pour la persistance web
 */
export const dbService = {
  getAll: (): Pharmacist[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  insert: (pharmacist: Pharmacist): void => {
    const db = dbService.getAll();
    db.unshift(pharmacist);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  },

  delete: (id: string): void => {
    const db = dbService.getAll();
    const filtered = db.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  count: (): number => {
    return dbService.getAll().length;
  }
};
