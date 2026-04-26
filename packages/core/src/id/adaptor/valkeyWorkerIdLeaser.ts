import { randomUUID } from "node:crypto";
import { type GlideClient, TimeUnit } from "@valkey/valkey-glide";
import type { WorkerIdLeaser } from "../model/workerIdLeaser.js";

const KEY_PREFIX = "worker:lease:";
const MAX_WORKER_ID = 1023;
// Note: TTLは秒単位。更新はTTLの半分の間隔で行う
const LEASE_TTL_SEC = 30;

export class ValkeyWorkerIdLeaser implements WorkerIdLeaser {
  readonly #client: GlideClient;
  readonly #leaseId: string;
  #workerId: number | undefined;
  #renewalTimer: NodeJS.Timeout | undefined;

  constructor(client: GlideClient) {
    this.#client = client;
    this.#leaseId = randomUUID();
  }

  async acquire(): Promise<number> {
    if (this.#workerId !== undefined) {
      return this.#workerId;
    }

    for (let id = 0; id <= MAX_WORKER_ID; id++) {
      const key = `${KEY_PREFIX}${id}`;
      const result = await this.#client.set(key, this.#leaseId, {
        conditionalSet: "onlyIfDoesNotExist",
        expiry: { type: TimeUnit.Seconds, count: LEASE_TTL_SEC },
      });
      if (result === "OK") {
        this.#workerId = id;
        console.log(`[ValkeyWorkerIdLeaser] acquired worker ID ${id}`);
        this.#startRenewal(key);
        return id;
      }
    }

    throw new Error("No available worker ID (all leases are taken)");
  }

  async release(): Promise<void> {
    if (this.#workerId === undefined) return;

    clearInterval(this.#renewalTimer);
    this.#renewalTimer = undefined;

    const key = `${KEY_PREFIX}${this.#workerId}`;

    const current = await this.#client.get(key);
    if (current === this.#leaseId) {
      await this.#client.del([key]);
    }

    console.log(`[ValkeyWorkerIdLeaser] released worker ID ${this.#workerId}`);
    this.#workerId = undefined;
  }

  #startRenewal(key: string): void {
    const intervalMs = (LEASE_TTL_SEC / 2) * 1000;
    this.#renewalTimer = setInterval(async () => {
      const current = await this.#client.get(key);
      if (current !== this.#leaseId) {
        clearInterval(this.#renewalTimer);
        this.#renewalTimer = undefined;
        this.#workerId = undefined;
        return;
      }
      await this.#client.expire(key, LEASE_TTL_SEC);
      console.log(
        `[ValkeyWorkerIdLeaser] renewed lease for worker ID ${this.#workerId}`,
      );
    }, intervalMs);
    // Note: リース更新が残っていてもNode.jsプロセスが終了できるようにする
    this.#renewalTimer.unref();
  }
}
