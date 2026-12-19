import type { PromiseResult } from "#/types/miniFn.js";
import type { Account, AccountId } from "../account.js";
import type { InactiveAccount, InactiveAccountId } from "../inactiveAccount.js";
import type { OnlineStatus } from "../onlineStatus.js";
import type { PendingAccount, PendingAccountId } from "../pendingAccount.js";

export interface AccountRepository {
  /**
   * アクティブなアカウントを保存する．存在しなければ，新規作成する．
   * @param account
   */
  save(account: Account): PromiseResult<Error, Account>;

  /**
   * 一つのアクティブなアカウントを取得する．
   * @param id
   */
  findById(id: AccountId): PromiseResult<Error, Account>;

  /**
   * アクティブなアカウントをすべて返す
   */
  findAll(): PromiseResult<Error, Account[]>;

  /**
   * アカウント名でアクティブなアカウントを取得する．
   * @param name
   */
  findByName(name: string): PromiseResult<Error, Account>;

  /**
   * アクティブなアカウントを削除する．この操作を行うときは必ずInactiveAccountRepositoryにアカウントを保存すること．
   */
  delete(id: AccountId): PromiseResult<Error, void>;
}

export interface InactiveAccountRepository {
  /**
   * 無効化済みアカウントを新規作成する．
   * @param inactiveAccount
   */
  save(inactiveAccount: InactiveAccount): PromiseResult<Error, InactiveAccount>;

  /**
   * 一つの無効化済みアカウントを取得する．
   * @param id
   */
  findById(id: InactiveAccountId): PromiseResult<Error, InactiveAccount>;

  /**
   * 無効化済みアカウントをすべて返す
   */
  findAll(): PromiseResult<Error, InactiveAccount[]>;

  /**
   * 無効化済みアカウントを削除する．なお，アカウントを完全に削除する目的で使用してはならない(アカウントは完全に削除しない)．
   * @param id
   */
  delete(id: InactiveAccountId): PromiseResult<Error, void>;
}

export interface PendingAccountRepository {
  /**
   * 仮アカウントを新規作成する．
   * @param pendingAccount
   */
  save(pendingAccount: PendingAccount): PromiseResult<Error, PendingAccount>;

  /**
   * 一つの仮アカウントを取得する．
   * @param id
   */
  findById(id: PendingAccountId): PromiseResult<Error, PendingAccount>;

  /**
   * 仮アカウントをすべて返す
   */
  findAll(): PromiseResult<Error, PendingAccount[]>;

  /**
   * 仮アカウントを削除する．この操作を行うときは必ずAccountRepositoryにアカウントを保存すること．
   * @param id
   */
  delete(id: PendingAccountId): PromiseResult<Error, void>;
}

export interface ActivateAccountRepository {
  /**
   * 有効化したアカウントの保存と，対応する仮アカウントの削除を一つの処理として行う．
   * @param account
   * @param pendingAccount
   */
  commit(
    account: Account,
    pendingAccount: PendingAccount,
  ): PromiseResult<Error, Account>;
}

export interface OnlineStatusRepository {
  /**
   * 保存されているオンライン状態を返す．
   */
  findAll(): PromiseResult<Error, OnlineStatus[]>;
}
