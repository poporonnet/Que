import { DrizzlePendingAccountRepository } from "#/account/adaptor/drizzle/pendingAccountRepository.js";
import { RegisterAccountService } from "#/account/service/application/register.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { idGenerator } from "#/id/idGenerator.js";

const pendingAccountRepository = new DrizzlePendingAccountRepository(
  drizzleClient,
);

export const registerAccountService = new RegisterAccountService(
  idGenerator,
  pendingAccountRepository,
);
