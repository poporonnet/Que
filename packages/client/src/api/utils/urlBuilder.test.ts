import { describe, expect, it } from "vitest";
import { urlBuilder } from "./urlBuilder";

describe("urlBuilder", () => {
  it("正しいURLを生成できる", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth");

    expect(url).toBe("/api/v1/auth");
  });

  it("空のクエリオブジェクトではクエリ文字列を付けない", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth", {});

    expect(url).toBe("/api/v1/auth");
  });

  it("undefinedの値はクエリパラメータに含めない", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth", {
      param1: "hello",
      param2: undefined,
    });

    expect(url).toBe("/api/v1/auth?param1=hello");
  });

  it("すべての値がundefinedの場合はクエリ文字列を付けない", () => {
    const buildUrl = urlBuilder("/api/v1");
    const url = buildUrl("/auth", {
      param1: undefined,
      param2: undefined,
    });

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
