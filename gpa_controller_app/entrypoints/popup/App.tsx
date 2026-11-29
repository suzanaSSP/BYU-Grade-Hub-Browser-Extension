import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { computeCumulativeGPA, computeSemesterGPA } from '@/shared/calculators/gpa';
import { getCourseSettings, hasActiveProjections } from '@/shared/calculators/planner';
import { CANVAS_ORIGIN } from '@/shared/canvas/api';
import { SYNC_CANVAS_MESSAGE, isStale } from '@/shared/canvas/sync';
import { canvasSyncStatus } from '@/shared/storage';
import { CourseRow } from './components/CourseRow';
import { GpaHeader } from './components/GpaHeader';
import { PriorGradesSection } from './components/PriorGradesSection';
import { SyncFooter } from './components/SyncFooter';
import { usePlannerStore } from './store';

export default function App() {
  const hydrated = usePlannerStore((s) => s.hydrated);
  const canvas = usePlannerStore((s) => s.canvasCourses);
  const learningSuite = usePlannerStore((s) => s.learningSuiteCourses);
  const canvasStatus = usePlannerStore((s) => s.canvasStatus);
  const learningSuiteStatus = usePlannerStore((s) => s.learningSuiteStatus);
  const settings = usePlannerStore((s) => s.settings);
  const priorGpa = usePlannerStore((s) => s.priorGpa);

  const hydrate = usePlannerStore((s) => s.hydrate);
  const setCreditHours = usePlannerStore((s) => s.setCreditHours);
  const setProjectedLetter = usePlannerStore((s) => s.setProjectedLetter);
  const setHidden = usePlannerStore((s) => s.setHidden);
  const resetProjections = usePlannerStore((s) => s.resetProjections);
  const setPriorGpa = usePlannerStore((s) => s.setPriorGpa);

  const [syncing, setSyncing] = useState(false);
  const [showHidden, setShowHidden] = useState(false);

  const syncCanvas = useCallback(async () => {
    setSyncing(true);
    try {
      await browser.runtime.sendMessage({ type: SYNC_CANVAS_MESSAGE });
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => hydrate(), [hydrate]);

  // Refresh Canvas on open when saved data is stale (FR-35).
  useEffect(() => {
    canvasSyncStatus.getValue().then((saved) => {
      if (isStale(saved)) void syncCanvas();
    });
  }, [syncCanvas]);

  const courses = useMemo(() => [...canvas, ...learningSuite], [canvas, learningSuite]);

  const visibleCourses = useMemo(
    () => courses.filter((course) => !settings[course.key]?.hidden),
    [courses, settings]
  );

  const hiddenCourses = useMemo(
    () => courses.filter((course) => settings[course.key]?.hidden),
    [courses, settings]
  );

  const semester = useMemo(() => computeSemesterGPA(courses, settings), [courses, settings]);
  const cumulativeGpa = useMemo(
    () => computeCumulativeGPA(semester, priorGpa),
    [semester, priorGpa]
  );
  const hasProjections = useMemo(
    () => hasActiveProjections(courses, settings),
    [courses, settings]
  );

  const priorCredits = priorGpa && priorGpa.credits > 0 ? priorGpa.credits : 0;

  return (
    <div className="flex w-[440px] max-h-[600px] flex-col bg-slate-50 text-slate-900 font-sans">
      <GpaHeader
        semester={semester}
        cumulativeGpa={cumulativeGpa}
        priorCredits={priorCredits}
        hasProjections={hasProjections}
        hasVisibleCourses={visibleCourses.length > 0}
        onResetProjections={resetProjections}
      />

      {/* Sync warnings */}
      {(canvasStatus.error || learningSuiteStatus.error === 'page-changed') && (
        <div className="space-y-1.5 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          {canvasStatus.error === 'logged-out' && (
            <p className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="shrink-0 text-amber-600" />
              <a
                href={CANVAS_ORIGIN}
                target="_blank"
                rel="noreferrer"
                className="font-medium underline hover:text-amber-700"
              >
                Visit Canvas to reconnect
              </a>
            </p>
          )}
          {canvasStatus.error === 'failed' && (
            <p className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="shrink-0 text-amber-600" />
              Couldn&apos;t reach Canvas. Showing saved grades.
            </p>
          )}
          {learningSuiteStatus.error === 'page-changed' && (
            <p className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="shrink-0 text-amber-600" />
              Learning Suite data may be outdated.
            </p>
          )}
        </div>
      )}

      {/* Course list */}
      <main className="flex-1 overflow-y-auto px-3 py-3">
        {!hydrated ? (
          <p className="py-6 text-center text-xs text-slate-400">Loading courses…</p>
        ) : courses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center">
            <p className="text-sm font-medium text-slate-700">No current courses yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Sync Canvas or open Learning Suite&apos;s Grade Summary below to load your classes.
            </p>
          </div>
        ) : (
          <>
            {visibleCourses.length > 0 ? (
              <>
                <div className="mb-1.5 flex items-center gap-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <span className="flex-1">Course</span>
                  <span className="w-12 text-center">Cr</span>
                  <span className="w-16 text-center">Proj.</span>
                  <span className="w-6" aria-hidden="true" />
                </div>

                <ul className="space-y-1.5">
                  {visibleCourses.map((course) => (
                    <CourseRow
                      key={course.key}
                      course={course}
                      settings={getCourseSettings(settings, course.key)}
                      onChangeCredits={(cr) => setCreditHours(course.key, cr)}
                      onChangeProjection={(letter) => setProjectedLetter(course.key, letter)}
                      onToggleHidden={() => setHidden(course.key, true)}
                    />
                  ))}
                </ul>
              </>
            ) : (
              <p className="py-3 text-center text-xs text-slate-500">
                All courses are currently hidden.
              </p>
            )}

            {hiddenCourses.length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowHidden((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-slate-500 transition hover:text-slate-800 cursor-pointer"
                >
                  {showHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                  {showHidden ? 'Hide' : 'Show'} hidden courses ({hiddenCourses.length})
                </button>

                {showHidden && (
                  <ul className="mt-1.5 space-y-1.5">
                    {hiddenCourses.map((course) => (
                      <CourseRow
                        key={course.key}
                        course={course}
                        settings={getCourseSettings(settings, course.key)}
                        muted
                        onChangeCredits={(cr) => setCreditHours(course.key, cr)}
                        onChangeProjection={(letter) => setProjectedLetter(course.key, letter)}
                        onToggleHidden={() => setHidden(course.key, false)}
                      />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {hydrated && <PriorGradesSection priorGpa={priorGpa} onChange={setPriorGpa} />}

      <SyncFooter
        canvasStatus={canvasStatus}
        learningSuiteStatus={learningSuiteStatus}
        syncing={syncing}
        onSyncCanvas={syncCanvas}
      />
    </div>
  );
}
