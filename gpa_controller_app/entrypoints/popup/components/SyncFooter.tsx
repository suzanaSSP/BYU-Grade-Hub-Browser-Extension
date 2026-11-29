import { ExternalLink, RefreshCw } from 'lucide-react';
import { formatLastSynced } from '@/shared/calculators/planner';
import { LS_GRADE_SUMMARY_URL } from '@/shared/scrapers/ls-sync';
import type { SyncStatus } from '@/shared/types';

interface SyncFooterProps {
  canvasStatus: SyncStatus;
  learningSuiteStatus: SyncStatus;
  syncing: boolean;
  onSyncCanvas: () => void;
}

export function SyncFooter({
  canvasStatus,
  learningSuiteStatus,
  syncing,
  onSyncCanvas,
}: SyncFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-4 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onSyncCanvas}
          disabled={syncing}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-byu-royal hover:text-byu-royal disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Syncing Canvas…' : 'Sync Canvas Now'}
        </button>

        <a
          href={LS_GRADE_SUMMARY_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md bg-byu-royal px-2.5 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-byu-navy"
        >
          Open Learning Suite
          <ExternalLink size={12} />
        </a>
      </div>

      <p className="mt-2 text-[11px] text-slate-500">
        Canvas: {formatLastSynced(canvasStatus.lastSyncedAt)} · Learning Suite:{' '}
        {formatLastSynced(learningSuiteStatus.lastSyncedAt)}
      </p>
    </footer>
  );
}

