import { Option, Result } from "@mikuroxina/mini-fn";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AccountId } from "#/account/model/account.js";
import { DrizzleChannelRepository } from "#/channel/adaptor/drizzle/channelRepository.js";
import { Channel, type ChannelId } from "#/channel/model/channel.js";
import { channelRoutes } from "./channel.js";

vi.mock("#/adaptor/drizzle.js", () => ({ drizzleClient: {} }));
vi.mock("#/adaptor/middleware/accountContextMiddleware.js", async () => {
  const { createMiddleware } = await import("hono/factory");
  return {
    accountContextMiddleware: createMiddleware(async (c, next) => {
      if (!c.req.header("Authorization")) {
        return c.json({ code: "UNAUTHORIZED" }, 401);
      }
      c.set("accountId", Option.some("ACTOR" as AccountId));
      await next();
    }),
  };
});

const createChannel = (id: string, parent?: Channel) =>
  Channel.reconstruct({
    id: id as ChannelId,
    name: "general",
    topic: "",
    parentChannelId: parent ? Option.some(parent.getId()) : Option.none(),
    isArchived: true,
  });

const request = (id = "AAAA", authenticated = true) =>
  channelRoutes.request(`/${id}/archive`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(authenticated ? { Authorization: "Bearer test" } : {}),
    },
    body: "{}",
  });

describe("DELETE /channels/:id/archive", () => {
  afterEach(() => vi.restoreAllMocks());

  it("対象と子孫のアーカイブを解除して保存し、空のJSONを返す", async () => {
    const channel = createChannel("AAAA");
    const child = createChannel("AAAB", channel);
    const grandchild = createChannel("AAAC", child);
    const repository = DrizzleChannelRepository.prototype;
    const findById = vi
      .spyOn(repository, "findById")
      .mockResolvedValue(Result.ok(channel));
    vi.spyOn(repository, "findAncestorsById").mockResolvedValue(Result.ok([]));
    const find = vi
      .spyOn(repository, "find")
      .mockResolvedValue(Result.ok([child, grandchild]));
    const saveMany = vi
      .spyOn(repository, "saveMany")
      .mockResolvedValue(Result.ok([channel, child, grandchild]));

    const response = await request();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({});
    expect(findById).toHaveBeenCalledWith("AAAA");
    expect(find).toHaveBeenCalledWith(
      Option.some(channel.getId()),
      Option.none(),
    );
    expect(saveMany).toHaveBeenCalledWith([channel, child, grandchild]);
    expect(
      [channel, child, grandchild].every((target) => !target.isArchived()),
    ).toBe(true);
  });

  it("対象が存在しない場合は404を返す", async () => {
    vi.spyOn(DrizzleChannelRepository.prototype, "findById").mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );
    const response = await request();
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: "CHANNEL_NOT_FOUND" });
  });

  it("祖先がアーカイブ済みの場合は409を返し、保存しない", async () => {
    const parent = createChannel("AAAA");
    const channel = createChannel("AAAB", parent);
    const repository = DrizzleChannelRepository.prototype;
    vi.spyOn(repository, "findById").mockResolvedValue(Result.ok(channel));
    vi.spyOn(repository, "findAncestorsById").mockResolvedValue(
      Result.ok([parent]),
    );
    const find = vi.spyOn(repository, "find");
    const saveMany = vi.spyOn(repository, "saveMany");

    const response = await request("AAAB");

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      code: "ANCESTOR_CHANNEL_ARCHIVED",
    });
    expect(channel.isArchived()).toBe(true);
    expect(find).not.toHaveBeenCalled();
    expect(saveMany).not.toHaveBeenCalled();
  });

  it("保存に失敗した場合は500を返す", async () => {
    const repository = DrizzleChannelRepository.prototype;
    vi.spyOn(repository, "findById").mockResolvedValue(
      Result.ok(createChannel("AAAA")),
    );
    vi.spyOn(repository, "findAncestorsById").mockResolvedValue(Result.ok([]));
    vi.spyOn(repository, "find").mockResolvedValue(Result.ok([]));
    vi.spyOn(repository, "saveMany").mockResolvedValue(
      Result.err(new Error("database error")),
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const response = await request();
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ code: "INTERNAL_ERROR" });
  });

  it("不正なIDは400を返し、サービスを呼ばない", async () => {
    const findById = vi.spyOn(DrizzleChannelRepository.prototype, "findById");
    expect((await request("invalid")).status).toBe(400);
    expect(findById).not.toHaveBeenCalled();
  });

  it("未認証の場合は401を返し、サービスを呼ばない", async () => {
    const findById = vi.spyOn(DrizzleChannelRepository.prototype, "findById");
    expect((await request("AAAA", false)).status).toBe(401);
    expect(findById).not.toHaveBeenCalled();
  });
});
