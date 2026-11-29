import { useState } from 'react';
import { Eye, EyeOff, Pencil } from 'lucide-react';
import { LETTER_GRADES } from '@/shared/calculators/planner';
import type { Course, CourseSettings, LetterGrade } from '@/shared/types';

interface CourseRowProps {
  course: Course;
  settings: CourseSettings;
  muted?: boolean;
  onChangeCredits: (credits: number) => void;
  onChangeProjection: (letter: LetterGrade | null) => void;
  onToggleHidden: () => void;
}

export function CourseRow({
  course,
  settings,
  muted = false,
  onChangeCredits,
  onChangeProjection,
  onToggleHidden,
}: CourseRowProps) {
  const [creditDraft, setCreditDraft] = useState<string | null>(null);

  const displayedCredits =
    creditDraft ?? (settings.creditHours > 0 ? String(settings.creditHours) : '');
  const isProjected = settings.projectedLetter !== null;

  function handleCreditChange(raw: string) {
    setCreditDraft(raw);
    if (raw.trim() === '') {
      onChangeCredits(0);
      return;
    }
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 0 && num <= 20) {
      onChangeCredits(num);
    }
  }

  function handleCreditBlur() {
    setCreditDraft(null);
  }

  function handleProjectionChange(value: string) {
    onChangeProjection(value === '' ? null : (value as LetterGrade));
  }

  return (
    <li
      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 transition ${
        muted
          ? 'border-slate-200 bg-slate-100/70 opacity-70'
          : isProjected
            ? 'border-projected-border/60 bg-projected-soft/60'
            : 'border-slate-200 bg-white'
      }`}
    >
      {/* Course info + current grade */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
              course.platform === 'canvas'
                ? 'bg-byu-royal/12 text-byu-royal'
                : 'bg-byu-navy/12 text-byu-navy'
            }`}
          >
            {course.platform === 'canvas' ? 'Canvas' : 'LS'}
          </span>
          <span className="truncate text-xs font-semibold text-slate-900" title={course.name}>
            {course.name}
          </span>
        </div>

        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
          {course.currentLetter === null ? (
            <span className="italic text-slate-400">No grade yet</span>
          ) : (
            <span className="tabular-nums">
              Current: <span className="font-medium text-slate-700">{course.currentLetter}</span>
              {course.currentPercent !== null && ` · ${course.currentPercent.toFixed(1)}%`}
            </span>
          )}
        </div>
      </div>

      {/* Credit hours input */}
      <input
        type="number"
        inputMode="decimal"
        min="0"
        max="20"
        step="0.5"
        value={displayedCredits}
        onChange={(e) => handleCreditChange(e.target.value)}
        onBlur={handleCreditBlur}
        placeholder="0"
        aria-label={`Credit hours for ${course.name}`}
        className="w-12 shrink-0 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-center text-xs font-medium tabular-nums text-slate-900 placeholder:text-slate-300 focus:border-byu-royal focus:outline-none focus:ring-1 focus:ring-byu-royal"
      />

      {/* Projected grade selector */}
      <div className="relative shrink-0">
        {isProjected && (
          <Pencil
            size={10}
            aria-hidden="true"
            className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 text-projected"
          />
        )}
        <select
          value={settings.projectedLetter ?? ''}
          onChange={(e) => handleProjectionChange(e.target.value)}
          aria-label={`Projected grade for ${course.name}`}
          className={`h-7 rounded-md border text-xs font-semibold transition focus:outline-none focus:ring-1 cursor-pointer ${
            isProjected
              ? 'w-16 border-projected-border bg-projected-soft pl-5 pr-1.5 text-projected focus:border-projected focus:ring-projected'
              : 'w-16 border-slate-300 bg-white px-2 text-slate-700 focus:border-byu-royal focus:ring-byu-royal'
          }`}
        >
          <option value="">—</option>
          {LETTER_GRADES.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>
      </div>

      {/* Hide / Unhide button */}
      <button
        type="button"
        onClick={onToggleHidden}
        title={settings.hidden ? 'Show course in GPA' : 'Hide course from GPA'}
        aria-label={settings.hidden ? `Show ${course.name}` : `Hide ${course.name}`}
        className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
      >
        {settings.hidden ? <Eye size={14} /> : <EyeOff size={14} />}
      </button>
    </li>
  );
}
