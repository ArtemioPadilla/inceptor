/** Type declarations for add-tauri-android.mjs — consumed by tsc and astro check. */
export function readTauriConfig(cwd: string): Record<string, any>;
export function patchAndroidConfig(
  config: Record<string, any>,
  minSdkVersion: number,
): { config: Record<string, any>; warning: string | null };
export const BACK_API_VERSION: string;
export function addBackHandling(cwd: string, pkg: Record<string, any>): Record<string, any>;
export function main(argv?: string[]): void;
