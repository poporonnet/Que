import type { WorkerIdLeaser } from "../model/workerIdLeaser.js";

export class StaticWorkerIdLeaser implements WorkerIdLeaser {
  readonly #workerId: number;

  constructor(workerId: number) {
    this.#workerId = workerId;
  }

  async acquire(): Promise<number> {
    return this.#workerId;
  }

  async release(): Promise<void> {}
}
