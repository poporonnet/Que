import { Option, Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import { idGenerator } from "#/id/idGenerator.js";

export interface ChannelConstructorArgs {
  id: ChannelID;
  name: string;
  topic: string;
  parentChannelId: Option.Option<ChannelID>;
  isArchived: boolean;
}
export type CreateChannelArgs = Omit<
  ChannelConstructorArgs,
  "id" | "isArchived"
>;

export const createChannelArgsSchema = v.object({
  /* 
  Note: UTF-8可視文字のみ許可している
  Letter(L), Number(N), Punctuation(P), Symbol(S), Space Separator(Zs)
  */
  name: v.pipe(
    v.string(),
    v.regex(/^[\p{L}\p{N}\p{P}\p{S}\p{Zs}]+$/u),
    v.minLength(1),
    v.maxLength(32),
  ),
  topic: v.pipe(
    v.string(),
    v.regex(/^[\p{L}\p{N}\p{P}\p{S}\p{Zs}]*$/u),
    v.maxLength(256),
  ),
  // Note: valibotにBase32の表現がないのでパディングつきBase32の正規表現を書いておく
  parentChannelId: v.optional(v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/))),
});

export type ChannelID = ID<Channel>;

export class Channel {
  readonly #id: ChannelID;
  #name: string;
  #topic: string;
  #parentChannelId: Option.Option<ChannelID>;
  #isArchived: boolean;

  private constructor(args: ChannelConstructorArgs) {
    this.#id = args.id;
    this.#name = args.name;
    this.#topic = args.topic;
    this.#parentChannelId = args.parentChannelId;
    this.#isArchived = args.isArchived;
  }

  static new(args: CreateChannelArgs): Result.Result<Error, Channel> {
    const parsedRes = v.safeParse(createChannelArgsSchema, args);
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid args`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const id = idGenerator.encodeWithBase32<Channel>();
    return Result.ok(
      new Channel({
        id: id,
        isArchived: false,
        name: args.name,
        topic: args.topic,
        parentChannelId: parsedRes.output.parentChannelId
          ? Option.some(parsedRes.output.parentChannelId as ChannelID)
          : Option.none(),
      }),
    );
  }
  static reconstruct(args: ChannelConstructorArgs): Channel {
    return new Channel(args);
  }

  // getter
  getId(): ChannelID {
    return this.#id;
  }
  getName(): string {
    return this.#name;
  }
  getTopic(): string {
    return this.#topic;
  }
  getParentChannelId(): Option.Option<ChannelID> {
    return this.#parentChannelId;
  }

  isArchived(): boolean {
    return this.#isArchived;
  }
}
