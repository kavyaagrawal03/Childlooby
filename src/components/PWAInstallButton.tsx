import { Download } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { canInstall, isIOS, installApp } = usePWAInstall();
  const [showIosTip, setShowIosTip] = useState(false);

  if (!canInstall && !isIOS) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          if (canInstall) {
            void installApp();
          } else {
            setShowIosTip((prev) => !prev);
          }
        }}
        className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:scale-[1.02] active:scale-[0.98]"
        aria-label="Install LittleBloom app"
      >
        <Download className="h-3.5 w-3.5" />
        {!compact && <span>Install</span>}
      </button>

      {showIosTip && isIOS && (
        <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-[var(--line-strong)] bg-[var(--panel-solid)] p-3 text-xs text-[var(--ink-2)] shadow-xl">
          Tap the <strong>Share</strong> icon in Safari, then select <strong>Add to Home Screen</strong> to use LittleBloom offline.
          <button
            type="button"
            onClick={() => setShowIosTip(false)}
            className="mt-2 block w-full rounded-xl bg-[var(--dock)] py-1.5 text-center font-semibold text-[var(--dock-ink)]"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
