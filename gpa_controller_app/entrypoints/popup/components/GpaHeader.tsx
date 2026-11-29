import { Pencil, RotateCcw } from 'lucide-react';
import type { SemesterGpa } from '@/shared/calculators/gpa';
import { formatGpa } from '@/shared/calculators/planner';

interface GpaHeaderProps {
  semester: SemesterGpa;
  cumulativeGpa: number | null;
  priorCredits: number;
  hasProjections: boolean;
  hasVisibleCourses: boolean;
  onResetProjections: () => void;
}

export function GpaHeader({
  semester,
  cumulativeGpa,
  priorCredits,
  hasProjections,
  hasVisibleCourses,
  onResetProjections,
}: GpaHeaderProps) {
  const totalCredits = semester.credits + priorCredits;

  const semesterSubtitle =
    semester.credits > 0
      ? `${formatCredits(semester.credits)} cr`
      : hasVisibleCourses
        ? 'Enter credits below'
        : 'No graded courses';

  const cumulativeSubtitle =
    totalCredits > 0
      ? priorCredits > 0
        ? `${formatCredits(totalCredits)} total cr`
        : `${formatCredits(semester.credits)} cr (no prior)`
      : 'Add credits or prior grades';

  return (
    <header className="bg-byu-navy px-4 pt-3.5 pb-4 text-white">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-bold tracking-tight text-white">BYU Grade Hub</h1>
          {hasProjections && (
            <span className="inline-flex items-center gap-1 rounded-full border border-projected-light/40 bg-projected-light/15 px-2 py-0.5 text-[11px] font-semibold text-projected-light">
              <Pencil size={10} />
              Projected
            </span>
          )}
        </div>

        {hasProjections && (
          <button
            type="button"
            onClick={onResetProjections}
            className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-white/20 cursor-pointer"
          >
            <RotateCcw size={11} />
            Reset projections
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div
          className={`rounded-lg px-3 py-2.5 border ${
            hasProjections ? 'border-projected-light/40 bg-white/10' : 'border-white/10 bg-white/8'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-200">
            <span>Semester GPA</span>
            {hasProjections && <Pencil size={11} className="text-projected-light" />}
          </div>
          <div
            className={`mt-0.5 text-2xl font-bold tabular-nums leading-tight ${
              hasProjections ? 'text-projected-light' : 'text-white'
            }`}
          >
            {formatGpa(semester.gpa)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">{semesterSubtitle}</div>
        </div>

        <div
          className={`rounded-lg px-3 py-2.5 border ${
            hasProjections ? 'border-projected-light/40 bg-white/10' : 'border-white/10 bg-white/8'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-200">
            <span>Cumulative GPA</span>
            {hasProjections && <Pencil size={11} className="text-projected-light" />}
          </div>
          <div
            className={`mt-0.5 text-2xl font-bold tabular-nums leading-tight ${
              hasProjections ? 'text-projected-light' : 'text-white'
            }`}
          >
            {formatGpa(cumulativeGpa)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">{cumulativeSubtitle}</div>
        </div>
      </div>
    </header>
  );
}

function formatCredits(credits: number): string {
  return Number.isInteger(credits) ? String(credits) : credits.toFixed(1);
}
