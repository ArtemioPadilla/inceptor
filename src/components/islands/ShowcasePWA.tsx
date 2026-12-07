import {
  $installPrompt,
  $needsRefresh,
  markNeedsRefresh,
  setUpdateActivator,
} from '@/stores/install';
import { $online } from '@/stores/online';
import ErrorBoundary from './ErrorBoundary';

let samplePrompt: BeforeInstallPromptEvent | undefined;
let restoreUpdate: (() => void) | undefined;

function simulateInstallPrompt() {
  if ($installPrompt.get()) return;
  samplePrompt = Object.assign(new Event('beforeinstallprompt'), {
    platforms: ['web'],
    userChoice: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' }),
    prompt: async () => {},
  });
  $installPrompt.set(samplePrompt);
}

function simulateUpdate() {
  if ($needsRefresh.get()) return;
  restoreUpdate = setUpdateActivator(async () => {
    $needsRefresh.set(false);
    restoreUpdate?.();
    restoreUpdate = undefined;
  });
  markNeedsRefresh();
}

function resetSimulation() {
  if ($installPrompt.get() === samplePrompt) $installPrompt.set(null);
  samplePrompt = undefined;
  if (restoreUpdate) {
    $needsRefresh.set(false);
    restoreUpdate();
    restoreUpdate = undefined;
  }
  $online.set(navigator.onLine);
}

const controls = [
  { name: 'Simulate install prompt', run: simulateInstallPrompt },
  { name: 'Simulate SW update', run: simulateUpdate },
  { name: 'Simulate offline', run: () => $online.set(false) },
  { name: 'Reset simulation', run: resetSimulation },
];

export default function ShowcasePWA() {
  return (
    <ErrorBoundary name="ShowcasePWA">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Trigger the site's install, update and offline notices. These controls simulate browser
          signals while keeping your current installation and network connection.
        </p>
        <div className="flex flex-wrap gap-2">
          {controls.map(({ name, run }) => (
            <button
              key={name}
              type="button"
              onClick={run}
              className="min-h-11 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm text-secondary-foreground hover:bg-secondary/80 focus-visible:outline-2 focus-visible:outline-ring"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </ErrorBoundary>
  );
}
