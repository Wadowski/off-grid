export interface BackgroundWorker {
  readonly name: string;
  start(): Promise<void>;
  stop(): Promise<void>;
}

export interface PeriodicWorkerOptions {
  readonly name: string;
  readonly intervalMs: number;
  readonly firstRunDelayMs: number;
  readonly run: () => Promise<void>;
}
