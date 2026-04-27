import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { valkeyClient } from "../adaptor/valkey.js";
import { ValkeyWorkerIdLeaser } from "./adaptor/valkeyWorkerIdLeaser.js";

// Note: 2022-12-01T00:00:00.000Z
export const EPOCH_SECOND = 166985280n;

const leaser = new ValkeyWorkerIdLeaser(valkeyClient);
const workerId = await leaser.acquire();

export const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: EPOCH_SECOND,
  workerId,
});
