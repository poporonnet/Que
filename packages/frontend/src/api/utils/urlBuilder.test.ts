import { describe, expect, it } from "vitest";
import { urlBuilder } from "./urlBuilder";

describe("urlBuilder", () => {
  it("正しいURLを生成できる", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth");

    expect(url).toBe("/api/v1/auth");
  });

  it("クエリパラメータを設定できる", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth", {
      param1: "hello",
      param2: "こんにちは",
    });

    expect(url).toBe(
      `/api/v1/auth?param1=hello&param2=${encodeURIComponent("こんにちは")}`,
    );
  });
});
