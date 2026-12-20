import { afterEach, expect, test, vi } from "vitest";

import { createApiStub, takeUnhandledRequests } from "./apiStub";

afterEach(() => {
  vi.unstubAllGlobals();
  takeUnhandledRequests();
});

test("stubs an exact non-API URL", async () => {
  const stub = createApiStub({}, [
    {
      url: "https://images.example.com/cat.png",
      handler: () =>
        new Response("bytes", { headers: { "Content-Type": "image/png" } }),
    },
  ]);
  vi.stubGlobal("fetch", stub.fetch);

  const response = await fetch("https://images.example.com/cat.png");

  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("image/png");
  expect(await response.text()).toBe("bytes");
  expect(stub.requests).toEqual([
    { path: "/cat.png", search: "", method: "GET", body: undefined },
  ]);
  expect(takeUnhandledRequests()).toEqual([]);
});

test("supports a method on a non-API URL stub", async () => {
  const stub = createApiStub({}, [
    {
      url: "https://images.example.com/cat.png",
      method: "post",
      handler: () => new Response(null, { status: 204 }),
    },
  ]);
  vi.stubGlobal("fetch", stub.fetch);

  const response = await fetch("https://images.example.com/cat.png", {
    method: "POST",
  });

  expect(response.status).toBe(204);
  expect(takeUnhandledRequests()).toEqual([]);
});

test("records a non-API URL as unhandled when no stub matches", async () => {
  const stub = createApiStub({}, [
    {
      url: "https://images.example.com/cat.png",
      handler: () => new Response("bytes"),
    },
  ]);
  vi.stubGlobal("fetch", stub.fetch);

  const response = await fetch("https://images.example.com/cat.png", {
    method: "POST",
  });

  expect(response.status).toBe(404);
  expect(takeUnhandledRequests()).toEqual(["POST /cat.png"]);
});
