import type { Course, CourseSettings, LetterGrade, PriorGpa } from '@/shared/types';
import { BYU_DEFAULT_SCALE } from './grades';

export const LETTER_GRADES: readonly LetterGrade[] = BYU_DEFAULT_SCALE.map((c) => c.letter);

export const DEFAULT_COURSE_SETTINGS: CourseSettings = {
  creditHours: 0,
  projectedLetter: null,
  hidden: false,
};

export function getCourseSettings(
  settings: Record<string, CourseSettings>,
  courseKey: string
): CourseSettings {
  return settings[courseKey] ?? DEFAULT_COURSE_SETTINGS;
}

export function updateCourseSetting(
  settings: Record<string, CourseSettings>,
  courseKey: string,
  patch: Partial<CourseSettings>
): Record<string, CourseSettings> {
  const current = getCourseSettings(settings, courseKey);
  return {
    ...settings,
    [courseKey]: { ...current, ...patch },
  };
}

/** Clears projected grades for every course while preserving credit hours and hidden flags. */
export function resetAllProjections(
  settings: Record<string, CourseSettings>
): Record<string, CourseSettings> {
  const next: Record<string, CourseSettings> = {};
  for (const [key, value] of Object.entries(settings)) {
    next[key] = { ...value, projectedLetter: null };
  }
  return next;
}

/** True when at least one visible course has a projected grade override. */
export function hasActiveProjections(
  courses: Course[],
  settings: Record<string, CourseSettings>
): boolean {
  return courses.some((course) => {
    const s = settings[course.key];
    return !s?.hidden && s?.projectedLetter != null;
  });
}

export function formatGpa(gpa: number | null): string {
  return gpa === null ? '—' : gpa.toFixed(2);
}

export function formatLastSynced(timestamp: number | null, now = Date.now()): string {
  if (timestamp === null) return 'never synced';
  const minutes = Math.max(0, Math.floor((now - timestamp) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

/**
 * Parses prior grade inputs into a valid PriorGpa object, or null when incomplete/invalid.
 */
export function parsePriorGpa(
  kind: PriorGpa['kind'],
  primaryInput: string,
  creditsInput: string
): PriorGpa | null {
  const primaryTrimmed = primaryInput.trim();
  const creditsTrimmed = creditsInput.trim();
  if (!primaryTrimmed || !creditsTrimmed) return null;

  const primary = Number(primaryTrimmed);
  const credits = Number(creditsTrimmed);
  if (!Number.isFinite(primary) || !Number.isFinite(credits) || credits <= 0 || primary < 0) {
    return null;
  }

  if (kind === 'gpa') {
    if (primary > 4) return null;
    return { kind: 'gpa', gpa: primary, credits };
  }
  return { kind: 'grade-points', gradePoints: primary, credits };
}

