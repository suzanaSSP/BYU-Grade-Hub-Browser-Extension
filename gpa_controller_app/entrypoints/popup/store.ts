import { create } from 'zustand';
import { resetAllProjections, updateCourseSetting } from '@/shared/calculators/planner';
import {
  canvasCourses,
  canvasSyncStatus,
  courseSettings,
  learningSuiteCourses,
  learningSuiteSyncStatus,
  priorGpa,
} from '@/shared/storage';
import type { Course, CourseSettings, LetterGrade, PriorGpa, SyncStatus } from '@/shared/types';

interface PlannerState {
  hydrated: boolean;
  canvasCourses: Course[];
  learningSuiteCourses: Course[];
  canvasStatus: SyncStatus;
  learningSuiteStatus: SyncStatus;
  settings: Record<string, CourseSettings>;
  priorGpa: PriorGpa | null;

  hydrate: () => () => void;
  setCreditHours: (courseKey: string, creditHours: number) => void;
  setProjectedLetter: (courseKey: string, letter: LetterGrade | null) => void;
  setHidden: (courseKey: string, hidden: boolean) => void;
  resetProjections: () => void;
  setPriorGpa: (next: PriorGpa | null) => void;
}

const INITIAL_SYNC_STATUS: SyncStatus = { lastSyncedAt: null, error: null };

export const usePlannerStore = create<PlannerState>((set, get) => ({
  hydrated: false,
  canvasCourses: [],
  learningSuiteCourses: [],
  canvasStatus: INITIAL_SYNC_STATUS,
  learningSuiteStatus: INITIAL_SYNC_STATUS,
  settings: {},
  priorGpa: null,

  hydrate: () => {
    let active = true;

    Promise.all([
      canvasCourses.getValue(),
      learningSuiteCourses.getValue(),
      canvasSyncStatus.getValue(),
      learningSuiteSyncStatus.getValue(),
      courseSettings.getValue(),
      priorGpa.getValue(),
    ]).then(([canvas, ls, cStatus, lsStatus, savedSettings, savedPrior]) => {
      if (!active) return;
      set({
        hydrated: true,
        canvasCourses: canvas,
        learningSuiteCourses: ls,
        canvasStatus: cStatus,
        learningSuiteStatus: lsStatus,
        settings: savedSettings,
        priorGpa: savedPrior,
      });
    });

    const unwatchers = [
      canvasCourses.watch((value) => set({ canvasCourses: value })),
      learningSuiteCourses.watch((value) => set({ learningSuiteCourses: value })),
      canvasSyncStatus.watch((value) => set({ canvasStatus: value })),
      learningSuiteSyncStatus.watch((value) => set({ learningSuiteStatus: value })),
      courseSettings.watch((value) => set({ settings: value })),
      priorGpa.watch((value) => set({ priorGpa: value })),
    ];

    return () => {
      active = false;
      for (const unwatch of unwatchers) unwatch();
    };
  },

  setCreditHours: (courseKey, creditHours) => {
    const safeCredits = Number.isFinite(creditHours) && creditHours >= 0 ? creditHours : 0;
    const next = updateCourseSetting(get().settings, courseKey, { creditHours: safeCredits });
    set({ settings: next });
    void courseSettings.setValue(next);
  },

  setProjectedLetter: (courseKey, projectedLetter) => {
    const next = updateCourseSetting(get().settings, courseKey, { projectedLetter });
    set({ settings: next });
    void courseSettings.setValue(next);
  },

  setHidden: (courseKey, hidden) => {
    const next = updateCourseSetting(get().settings, courseKey, { hidden });
    set({ settings: next });
    void courseSettings.setValue(next);
  },

  resetProjections: () => {
    const next = resetAllProjections(get().settings);
    set({ settings: next });
    void courseSettings.setValue(next);
  },

  setPriorGpa: (next) => {
    set({ priorGpa: next });
    void priorGpa.setValue(next);
  },
}));
