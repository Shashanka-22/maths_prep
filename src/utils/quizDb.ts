import { QuizHistoryEntry, QuizSession, UserProgress } from '../types/quiz';
import {
  createInitialProgress,
  loadPreferences,
  normalizeProgress,
  readLegacyLocalProgress,
} from './storage';

const DB_NAME = 'mathquest_class3_db';
const DB_VERSION = 1;

const STORE_SESSIONS = 'sessions';
const STORE_PROGRESS = 'progress';
const STORE_HISTORY = 'history';
const PROGRESS_DOC_KEY = 'user_progress';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openQuizDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbSupported()) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const oldVersion = event.oldVersion || 0;

        if (oldVersion < 1) {
          if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
            const sessionStore = db.createObjectStore(STORE_SESSIONS, { keyPath: 'id' });
            sessionStore.createIndex('status', 'status', { unique: false });
            sessionStore.createIndex('lastActiveAt', 'lastActiveAt', { unique: false });
          }

          if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
            db.createObjectStore(STORE_PROGRESS, { keyPath: 'key' });
          }

          if (!db.objectStoreNames.contains(STORE_HISTORY)) {
            const historyStore = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
            historyStore.createIndex('completedAt', 'completedAt', { unique: false });
          }
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };

      request.onblocked = () => {
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

function normalizeSession(raw: Partial<QuizSession>): QuizSession | null {
  if (!raw || !raw.id || !Array.isArray(raw.questions) || raw.questions.length === 0) {
    return null;
  }
  const answers = raw.answers && typeof raw.answers === 'object' ? raw.answers : {};
  const completedQuestionIds = Array.isArray(raw.completedQuestionIds)
    ? raw.completedQuestionIds
    : Object.keys(answers);
  const scoreEarned =
    typeof raw.scoreEarned === 'number'
      ? raw.scoreEarned
      : Object.values(answers).reduce((acc, a) => acc + a.marksEarned, 0);
  const totalPossibleMarks =
    typeof raw.totalPossibleMarks === 'number'
      ? raw.totalPossibleMarks
      : raw.questions.reduce((acc, q) => acc + q.marks, 0);

  return {
    id: raw.id,
    title: raw.title || 'Maths Quiz',
    mode: raw.mode || 'practice',
    status: raw.status || (raw.completedAt ? 'completed' : 'active'),
    topicLabel: raw.topicLabel,
    difficultyLabel: raw.difficultyLabel,
    paperSetLabel: raw.paperSetLabel,
    questions: raw.questions,
    currentIndex: Math.max(
      0,
      Math.min(raw.questions.length - 1, typeof raw.currentIndex === 'number' ? raw.currentIndex : 0)
    ),
    pendingSelectedIndex:
      typeof raw.pendingSelectedIndex === 'number' ? raw.pendingSelectedIndex : null,
    answers,
    scoreEarned,
    totalPossibleMarks,
    completedQuestionIds,
    talliedQuestionIds: Array.isArray(raw.talliedQuestionIds)
      ? raw.talliedQuestionIds
      : completedQuestionIds,
    startedAt: typeof raw.startedAt === 'number' ? raw.startedAt : Date.now(),
    lastActiveAt: typeof raw.lastActiveAt === 'number' ? raw.lastActiveAt : Date.now(),
    activeElapsedMs: typeof raw.activeElapsedMs === 'number' ? raw.activeElapsedMs : 0,
    completedAt: raw.completedAt,
    totalTimeSeconds: raw.totalTimeSeconds,
  };
}

export interface HydratedQuizState {
  progress: UserProgress;
  activeSession: QuizSession | null;
  pausedSessions: QuizSession[];
  history: QuizHistoryEntry[];
}

export async function hydrateQuizDatabase(): Promise<HydratedQuizState> {
  const prefs = loadPreferences();
  const db = await openQuizDb();

  if (!db) {
    const legacy = readLegacyLocalProgress() || createInitialProgress();
    legacy.soundEnabled = prefs.soundEnabled;
    return {
      progress: legacy,
      activeSession: null,
      pausedSessions: [],
      history: legacy.history,
    };
  }

  try {
    const [storedProgressDoc, allSessionsRaw, allHistoryRaw] = await Promise.all([
      new Promise<{ key: string; data: UserProgress } | undefined>((resolve) => {
        const tx = db.transaction(STORE_PROGRESS, 'readonly');
        const req = tx.objectStore(STORE_PROGRESS).get(PROGRESS_DOC_KEY);
        req.onsuccess = () => resolve(req.result as { key: string; data: UserProgress } | undefined);
        req.onerror = () => resolve(undefined);
      }),
      new Promise<QuizSession[]>((resolve) => {
        const tx = db.transaction(STORE_SESSIONS, 'readonly');
        const req = tx.objectStore(STORE_SESSIONS).getAll();
        req.onsuccess = () => resolve((req.result as QuizSession[]) || []);
        req.onerror = () => resolve([]);
      }),
      new Promise<QuizHistoryEntry[]>((resolve) => {
        const tx = db.transaction(STORE_HISTORY, 'readonly');
        const req = tx.objectStore(STORE_HISTORY).getAll();
        req.onsuccess = () => resolve((req.result as QuizHistoryEntry[]) || []);
        req.onerror = () => resolve([]);
      }),
    ]);

    let progress: UserProgress;
    if (storedProgressDoc?.data) {
      progress = normalizeProgress(storedProgressDoc.data);
    } else {
      const legacy = readLegacyLocalProgress();
      progress = legacy || createInitialProgress();
      await saveProgressRecord(progress);
      if (progress.history.length > 0 && allHistoryRaw.length === 0) {
        for (const h of progress.history) {
          await saveHistoryRecord(h);
        }
      }
    }

    progress.soundEnabled = prefs.soundEnabled;

    // Sort history newest-first and merge any migrated entries
    const historyMap = new Map<string, QuizHistoryEntry>();
    for (const h of allHistoryRaw) {
      historyMap.set(h.id, h);
    }
    for (const h of progress.history) {
      if (!historyMap.has(h.id)) {
        historyMap.set(h.id, h);
      }
    }
    const sortedHistory = Array.from(historyMap.values()).sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    progress.history = sortedHistory;

    const normalizedSessions = allSessionsRaw
      .map((s) => normalizeSession(s))
      .filter((s): s is QuizSession => Boolean(s));

    const activeList = normalizedSessions
      .filter((s) => s.status === 'active')
      .sort((a, b) => b.lastActiveAt - a.lastActiveAt);

    const activeSession = activeList[0] ?? null;

    // If somehow more than 1 session was marked active, demote older ones cleanly to paused
    if (activeList.length > 1) {
      for (const extra of activeList.slice(1)) {
        const demoted: QuizSession = { ...extra, status: 'paused' };
        await saveSessionRecord(demoted);
      }
    }

    const pausedSessions = normalizedSessions
      .filter((s) => s.status === 'paused' || (s.status === 'active' && s.id !== activeSession?.id))
      .sort((a, b) => b.lastActiveAt - a.lastActiveAt);

    return {
      progress,
      activeSession,
      pausedSessions,
      history: sortedHistory,
    };
  } catch {
    const fallback = createInitialProgress();
    fallback.soundEnabled = prefs.soundEnabled;
    return {
      progress: fallback,
      activeSession: null,
      pausedSessions: [],
      history: [],
    };
  }
}

export async function saveSessionRecord(session: QuizSession): Promise<void> {
  const db = await openQuizDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      tx.objectStore(STORE_SESSIONS).put(session);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteSessionRecord(sessionId: string): Promise<void> {
  const db = await openQuizDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      tx.objectStore(STORE_SESSIONS).delete(sessionId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveProgressRecord(progress: UserProgress): Promise<void> {
  const db = await openQuizDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_PROGRESS, 'readwrite');
      tx.objectStore(STORE_PROGRESS).put({ key: PROGRESS_DOC_KEY, data: progress });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveHistoryRecord(entry: QuizHistoryEntry): Promise<void> {
  const db = await openQuizDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearAllQuizData(): Promise<UserProgress> {
  const fresh = createInitialProgress();
  const db = await openQuizDb();
  if (!db) return fresh;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([STORE_SESSIONS, STORE_PROGRESS, STORE_HISTORY], 'readwrite');
      tx.objectStore(STORE_SESSIONS).clear();
      tx.objectStore(STORE_HISTORY).clear();
      tx.objectStore(STORE_PROGRESS).put({ key: PROGRESS_DOC_KEY, data: fresh });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });

  return fresh;
}
