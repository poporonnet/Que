import type { Option } from "@mikuroxina/mini-fn";
import { idGenerator } from "#/id/idGenerator.js";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";
import type { AccountId, AvatarId } from "../account.js";
import type { PendingAccountId } from "../pendingAccount.js";

export type AccountEvent =
  | AccountCreatedEvent
  | AccountActivatedEvent
  | AccountDeactivatedEvent
  | AccountSessionStartedEvent
  | AccountSessionEndedEvent
  | AccountAvatarSetEvent
  | AccountAvatarChangedEvent
  | AccountAvatarUnsetEvent
  | AccountProfileBioChangedEvent
  | AccountNicknameChangedEvent;

export type AccountEventName = DomainEventNameOf<AccountEvent>;

type AccountEventArgs<T extends AccountEvent> = Omit<
  T,
  "id" | "timestamp" | "version"
>;

export const accountEventFactory = {
  created(args: AccountEventArgs<AccountCreatedEvent>): AccountCreatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  activated(
    args: AccountEventArgs<AccountActivatedEvent>,
  ): AccountActivatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  deactivated(
    args: AccountEventArgs<AccountDeactivatedEvent>,
  ): AccountDeactivatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  sessionStarted(
    args: AccountEventArgs<AccountSessionStartedEvent>,
  ): AccountSessionStartedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  sessionEnded(
    args: AccountEventArgs<AccountSessionEndedEvent>,
  ): AccountSessionEndedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  avatarSet(
    args: AccountEventArgs<AccountAvatarSetEvent>,
  ): AccountAvatarSetEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  avatarChanged(
    args: AccountEventArgs<AccountAvatarChangedEvent>,
  ): AccountAvatarChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  avatarUnset(
    args: AccountEventArgs<AccountAvatarUnsetEvent>,
  ): AccountAvatarUnsetEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  profileBioChanged(
    args: AccountEventArgs<AccountProfileBioChangedEvent>,
  ): AccountProfileBioChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  nicknameChanged(
    args: AccountEventArgs<AccountNicknameChangedEvent>,
  ): AccountNicknameChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
};

export interface AccountCreatedEvent
  extends DomainEvent<PendingAccountId, "account.created", void> {}
export interface AccountActivatedEvent
  extends DomainEvent<AccountId, "account.activated", void> {}
export interface AccountDeactivatedEvent
  extends DomainEvent<AccountId, "account.deactivated", void> {}

export interface AccountSessionStartedEvent
  extends DomainEvent<
    AccountId,
    "account.session.started",
    // Note: IPアドレスとポート番号を入れることを想定． beforeは無いのでafterに入れる
    string
  > {}
export interface AccountSessionEndedEvent
  extends DomainEvent<AccountId, "account.session.ended", string> {}

export interface AccountAvatarSetEvent
  extends DomainEvent<
    AccountId,
    "account.avatar.set",
    Option.Option<AvatarId>
  > {}
export interface AccountAvatarChangedEvent
  extends DomainEvent<AccountId, "account.avatar.changed", AvatarId> {}
export interface AccountAvatarUnsetEvent
  extends DomainEvent<
    AccountId,
    "account.avatar.unset",
    Option.Option<AvatarId>
  > {}

export interface AccountProfileBioChangedEvent
  extends DomainEvent<AccountId, "account.profile.bio.changed", string> {}

export interface AccountNicknameChangedEvent
  extends DomainEvent<
    AccountId,
    "account.nickname.changed",
    Option.Option<string>
  > {}
