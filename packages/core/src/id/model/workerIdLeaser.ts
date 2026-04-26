export interface WorkerIdLeaser {
  acquire(): Promise<number>;
  release(): Promise<void>;
}
