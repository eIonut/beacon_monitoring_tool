// What the target answers with. Changed at runtime through POST /_control.
export interface Settings {
  status: number;
  delayMs: number;
  location: string;
}

export interface SettingsStore {
  get(): Settings;
  set(next: Settings): void;
}

// Node runs this on one thread, so plain state needs no lock
// (the Go version guarded it with a sync.Mutex).
export function createSettingsStore(initial: Settings = { status: 200, delayMs: 0, location: '' }): SettingsStore {
  let current = initial;
  return {
    get: () => current,
    set: (next) => {
      current = next;
    },
  };
}
