import { openDB, type DBSchema } from 'idb';

export interface InfractionLog {
  id?: number;
  timestamp: number;
  type: 'tab_switch' | 'no_face' | 'head_pose' | 'cell_phone' | 'camera_off';
  description: string;
  frameCapture?: string; // base64 image
  penaltyLevel: 1 | 2 | 3;
}

interface ConfenPlayDB extends DBSchema {
  infractions: {
    key: number;
    value: InfractionLog;
    indexes: { 'by-timestamp': number };
  };
  checkin: {
    key: string;
    value: { id: string; photo: string; timestamp: number };
  };
}

const DB_NAME = 'confenplay-proctoring';
const DB_VERSION = 1;

async function getDB() {
  return openDB<ConfenPlayDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('infractions')) {
        const store = db.createObjectStore('infractions', { keyPath: 'id', autoIncrement: true });
        store.createIndex('by-timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains('checkin')) {
        db.createObjectStore('checkin', { keyPath: 'id' });
      }
    },
  });
}

export async function saveInfraction(log: InfractionLog): Promise<void> {
  const db = await getDB();
  await db.add('infractions', log);
}

export async function getInfractions(): Promise<InfractionLog[]> {
  const db = await getDB();
  return db.getAllFromIndex('infractions', 'by-timestamp');
}

export async function saveCheckinPhoto(photo: string): Promise<void> {
  const db = await getDB();
  await db.put('checkin', { id: 'checkin-photo', photo, timestamp: Date.now() });
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  await db.clear('infractions');
  await db.clear('checkin');
}

export function captureFrame(video: HTMLVideoElement): string {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.7);
}
