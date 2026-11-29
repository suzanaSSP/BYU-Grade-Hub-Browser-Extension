import { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { parsePriorGpa } from '@/shared/calculators/planner';
import type { PriorGpa } from '@/shared/types';

interface PriorGradesSectionProps {
  priorGpa: PriorGpa | null;
  onChange: (next: PriorGpa | null) => void;
}

export function PriorGradesSection({ priorGpa, onChange }: PriorGradesSectionProps) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<PriorGpa['kind']>(priorGpa?.kind ?? 'grade-points');
  const [primaryInput, setPrimaryInput] = useState(() =>
    priorGpa ? String(priorGpa.kind === 'grade-points' ? priorGpa.gradePoints : priorGpa.gpa) : ''
  );
  const [creditsInput, setCreditsInput] = useState(() =>
    priorGpa ? String(priorGpa.credits) : ''
  );

  function commit(nextKind: PriorGpa['kind'], nextPrimary: string, nextCredits: string) {
    onChange(parsePriorGpa(nextKind, nextPrimary, nextCredits));
  }

  function handleKindChange(nextKind: PriorGpa['kind']) {
    if (nextKind === kind) return;
    setKind(nextKind);
    setPrimaryInput('');
    if (priorGpa) {
      onChange(null);
    }
  }

  function handlePrimaryChange(value: string) {
    setPrimaryInput(value);
    commit(kind, value, creditsInput);
  }

  function handleCreditsChange(value: string) {
    setCreditsInput(value);
    commit(kind, primaryInput, value);
  }

  function handleClear() {
    setPrimaryInput('');
    setCreditsInput('');
    onChange(null);
  }

  const hasDraft = primaryInput.trim() !== '' || creditsInput.trim() !== '' || priorGpa !== null;
  const gpaOutOfRange = kind === 'gpa' && primaryInput.trim() !== '' && Number(primaryInput) > 4;

  const summaryText = priorGpa
    ? priorGpa.kind === 'grade-points'
      ? `${priorGpa.gradePoints} pts · ${priorGpa.credits} cr`
      : `${priorGpa.gpa.toFixed(2)} GPA · ${priorGpa.credits} cr`
    : 'Not set';

  return (
    <section className="border-t border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition hover:bg-slate-50 cursor-pointer"
      >
        <span className="flex items-center gap-1.5 font-semibold text-slate-700">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          Prior grades
        </span>
        <span className="tabular-nums text-[11px] text-slate-500">{summaryText}</span>
      </button>

      {open && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Prior grades input mode"
              className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 text-[11px]"
            >
              <button
                type="button"
                onClick={() => handleKindChange('grade-points')}
                className={`rounded px-2 py-1 font-medium transition cursor-pointer ${
                  kind === 'grade-points'
                    ? 'bg-byu-navy text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Grade points
              </button>
              <button
                type="button"
                onClick={() => handleKindChange('gpa')}
                className={`rounded px-2 py-1 font-medium transition cursor-pointer ${
                  kind === 'gpa' ? 'bg-byu-navy text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Previous GPA
              </button>
            </div>

            {hasDraft && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={12} />
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                {kind === 'grade-points' ? 'Total grade points' : 'Previous GPA'}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max={kind === 'gpa' ? '4' : undefined}
                step="0.01"
                value={primaryInput}
                onChange={(e) => handlePrimaryChange(e.target.value)}
                placeholder={kind === 'grade-points' ? 'e.g. 211.49' : 'e.g. 3.52'}
                className={`w-full rounded-md border bg-white px-2.5 py-1.5 text-xs tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
                  gpaOutOfRange
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                    : 'border-slate-300 focus:border-byu-royal focus:ring-byu-royal'
                }`}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                GPA hours completed
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={creditsInput}
                onChange={(e) => handleCreditsChange(e.target.value)}
                placeholder="e.g. 60"
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-byu-royal focus:outline-none focus:ring-1 focus:ring-byu-royal"
              />
            </label>
          </div>

          {gpaOutOfRange ? (
            <p className="mt-1.5 text-[11px] text-red-600">GPA must be between 0.00 and 4.00.</p>
          ) : (
            <p className="mt-1.5 text-[11px] text-slate-500">
              {kind === 'grade-points'
                ? 'Exact: copy total grade points and GPA hours from your BYU transcript.'
                : 'Approximate fallback — grade points from your transcript are more exact.'}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
