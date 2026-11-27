import type {
  ActiveSessionDraft,
  CompletedPracticeSession,
  MemoryBestScores,
  UserSpeedMathProfile,
} from '@/features/speed-math/types/speedMath';

const STORAGE_KEYS = {
  HISTORY: 'exam_portal_speed_math_history_v1',
  PROFILE: 'exam_portal_speed_math_profile_v1',
  MEMORY_SCORES: 'exam_portal_speed_math_memory_v1',
  ACTIVE_DRAFT: 'exam_portal_speed_math_active_draft_v1',
} as const;

const MAX_HISTORY_ITEMS = 100;

function safeReadJson<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (parsed === null || typeof parsed !== 'object') return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(storage: Storage, key: string, value: T): boolean {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const speedMathStorage = {
  getProfile(): UserSpeedMathProfile {
    if (typeof window === 'undefined') {
      return { userId: 'local-user', displayName: 'Aspirant' };
    }
    const parsed = safeReadJson<Partial<UserSpeedMathProfile>>(
      window.localStorage,
      STORAGE_KEYS.PROFILE,
      {}
    );
    return {
      userId: typeof parsed.userId === 'string' && parsed.userId ? parsed.userId : 'local-user',
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName.trim()
          : 'Aspirant',
    };
  },

  saveProfile(profile: UserSpeedMathProfile): boolean {
    if (typeof window === 'undefined') return false;
    return safeWriteJson(window.localStorage, STORAGE_KEYS.PROFILE, profile);
  },

  getHistory(): CompletedPracticeSession[] {
    if (typeof window === 'undefined') return [];
    const parsed = safeReadJson<unknown>(window.localStorage, STORAGE_KEYS.HISTORY, []);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CompletedPracticeSession =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CompletedPracticeSession).sessionId === 'string' &&
        typeof (item as CompletedPracticeSession).analytics === 'object'
    );
  },

  saveSession(session: CompletedPracticeSession): CompletedPracticeSession[] {
    const existing = this.getHistory();
    if (existing.some((s) => s.sessionId === session.sessionId)) {
      return existing;
    }
    const updated = [session, ...existing].slice(0, MAX_HISTORY_ITEMS);
    if (typeof window !== 'undefined') {
      safeWriteJson(window.localStorage, STORAGE_KEYS.HISTORY, updated);
    }
    return updated;
  },

  getSessionById(sessionId: string): CompletedPracticeSession | null {
    return this.getHistory().find((s) => s.sessionId === sessionId) ?? null;
  },

  clearHistory(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch {
      // ignore storage access errors
    }
  },

  getMemoryScores(): MemoryBestScores {
    if (typeof window === 'undefined') return {};
    return safeReadJson<MemoryBestScores>(window.localStorage, STORAGE_KEYS.MEMORY_SCORES, {});
  },

  saveMemoryScores(scores: MemoryBestScores): boolean {
    if (typeof window === 'undefined') return false;
    return safeWriteJson(window.localStorage, STORAGE_KEYS.MEMORY_SCORES, scores);
  },

  saveActiveDraft(draft: ActiveSessionDraft): boolean {
    if (typeof window === 'undefined') return false;
    return safeWriteJson(window.sessionStorage, STORAGE_KEYS.ACTIVE_DRAFT, draft);
  },

  loadActiveDraft(): ActiveSessionDraft | null {
    if (typeof window === 'undefined') return null;
    const parsed = safeReadJson<Partial<ActiveSessionDraft> | null>(
      window.sessionStorage,
      STORAGE_KEYS.ACTIVE_DRAFT,
      null
    );
    if (
      !parsed ||
      typeof parsed.sessionId !== 'string' ||
      !parsed.config ||
      !Array.isArray(parsed.questions)
    ) {
      return null;
    }
    return parsed as ActiveSessionDraft;
  },

  clearActiveDraft(): void {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_DRAFT);
    } catch {
      // ignore
    }
  },
};
