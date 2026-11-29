import { describe, expect, it } from 'vitest';
import type { Course, CourseSettings } from '@/shared/types';
import {
  DEFAULT_COURSE_SETTINGS,
  LETTER_GRADES,
  formatGpa,
  formatLastSynced,
  getCourseSettings,
  hasActiveProjections,
  parsePriorGpa,
  resetAllProjections,
  updateCourseSetting,
} from './planner';

function course(key: string): Course {
  return {
    key,
    platform: 'canvas',
    name: key,
    currentPercent: 90,
    currentLetter: 'A-',
  };
}

describe('LETTER_GRADES', () => {
  it('lists all 12 BYU grades from A down to E', () => {
    expect(LETTER_GRADES).toEqual([
      'A',
      'A-',
      'B+',
      'B',
      'B-',
      'C+',
      'C',
      'C-',
      'D+',
      'D',
      'D-',
      'E',
    ]);
  });
});

describe('course settings helpers', () => {
  it('returns defaults for an unconfigured course', () => {
    expect(getCourseSettings({}, 'canvas:1')).toEqual(DEFAULT_COURSE_SETTINGS);
  });

  it('merges partial updates without losing other fields or courses', () => {
    const initial: Record<string, CourseSettings> = {
      'canvas:1': { creditHours: 3, projectedLetter: 'A', hidden: false },
    };
    const updated = updateCourseSetting(initial, 'canvas:1', { hidden: true });
    expect(updated['canvas:1']).toEqual({ creditHours: 3, projectedLetter: 'A', hidden: true });

    const added = updateCourseSetting(updated, 'learning-suite:abc', { creditHours: 1.5 });
    expect(added['learning-suite:abc']).toEqual({
      creditHours: 1.5,
      projectedLetter: null,
      hidden: false,
    });
    expect(added['canvas:1']).toEqual(updated['canvas:1']);
  });

  it('resets projections while keeping credit hours and hidden state', () => {
    const settings: Record<string, CourseSettings> = {
      'canvas:1': { creditHours: 3, projectedLetter: 'A', hidden: false },
      'learning-suite:2': { creditHours: 4, projectedLetter: 'B+', hidden: true },
    };
    expect(resetAllProjections(settings)).toEqual({
      'canvas:1': { creditHours: 3, projectedLetter: null, hidden: false },
      'learning-suite:2': { creditHours: 4, projectedLetter: null, hidden: true },
    });
  });

  it('detects active projections only on visible courses', () => {
    const courses = [course('canvas:1'), course('canvas:2')];
    expect(hasActiveProjections(courses, {})).toBe(false);
    expect(
      hasActiveProjections(courses, {
        'canvas:1': { creditHours: 3, projectedLetter: 'A', hidden: true },
      })
    ).toBe(false);
    expect(
      hasActiveProjections(courses, {
        'canvas:2': { creditHours: 3, projectedLetter: 'B', hidden: false },
      })
    ).toBe(true);
  });
});

describe('formatting helpers', () => {
  it('formats GPA to two decimals or an em dash when null', () => {
    expect(formatGpa(null)).toBe('—');
    expect(formatGpa(4)).toBe('4.00');
    expect(formatGpa(3.678)).toBe('3.68');
  });

  it('formats relative sync timestamps', () => {
    const now = 1_700_000_000_000;
    expect(formatLastSynced(null, now)).toBe('never synced');
    expect(formatLastSynced(now - 30_000, now)).toBe('just now');
    expect(formatLastSynced(now - 5 * 60_000, now)).toBe('5 min ago');
    expect(formatLastSynced(now - 3 * 3_600_000, now)).toBe('3 h ago');
    expect(formatLastSynced(now - 48 * 3_600_000, now)).toBe('2 d ago');
  });
});

describe('parsePriorGpa', () => {
  it('parses valid grade points and credits', () => {
    expect(parsePriorGpa('grade-points', '211.49', '60')).toEqual({
      kind: 'grade-points',
      gradePoints: 211.49,
      credits: 60,
    });
  });

  it('parses valid fallback GPA and credits', () => {
    expect(parsePriorGpa('gpa', '3.52', '45.5')).toEqual({
      kind: 'gpa',
      gpa: 3.52,
      credits: 45.5,
    });
  });

  it('returns null for incomplete, negative, zero-credit, or out-of-range inputs', () => {
    expect(parsePriorGpa('grade-points', '', '60')).toBeNull();
    expect(parsePriorGpa('grade-points', '200', '')).toBeNull();
    expect(parsePriorGpa('grade-points', '200', '0')).toBeNull();
    expect(parsePriorGpa('grade-points', '-5', '60')).toBeNull();
    expect(parsePriorGpa('gpa', '4.1', '60')).toBeNull();
    expect(parsePriorGpa('gpa', 'abc', '60')).toBeNull();
  });
});

