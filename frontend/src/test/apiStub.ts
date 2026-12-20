import { getApiUrl } from "@/api/helpers";
import type { paths } from "@/api/schema";
import type { JsonBody, JsonResponse } from "@/api/schema-helpers";

export interface RecordedRequest {
  path: string;
  search: string;
  method: string;
  body: unknown;
}

type Operation = "get" | "post" | "patch" | "put" | "delete";

type StubBody<P extends keyof paths, M extends Operation> =
  JsonBody<P, M> extends never ? unknown : JsonBody<P, M>;

type Reply<P extends keyof paths, M extends Operation> =
  JsonResponse<P, M> | Response;

type Handler<P extends keyof paths, M extends Operation> = (request: {
  body: StubBody<P, M>;
  search: URLSearchParams;
  path: string;
}) => Reply<P, M> | Promise<Reply<P, M>>;

export type Routes = {
  [P in keyof paths]?: {
    [M in Extract<keyof paths[P], Operation>]?: Handler<P, M>;
  };
};

export interface UrlRoute {
  url: string;
  method?: string;
  handler: () => Response | Promise<Response>;
}

type UrlMatcher = Required<UrlRoute>;

const toMatcher = (pathname: string) =>
  new RegExp(
    `^${pathname
      .split("/")
      .map((segment) => (/^\{[^}]+\}$/.test(segment) ? "[^/]+" : segment))
      .join("/")}$`,
  );

type AnyHandler = (request: {
  body: unknown;
  search: URLSearchParams;
  path: string;
}) => unknown;

const unhandled: string[] = [];

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export const errorResponse = (status: number, message: string) =>
  jsonResponse({ message }, status);

export const takeUnhandledRequests = () => unhandled.splice(0);

export const createApiStub = (routes: Routes, urlRoutes: UrlRoute[] = []) => {
  const requests: RecordedRequest[] = [];
  const urls: UrlMatcher[] = urlRoutes.map((route) => ({
    url: route.url,
    method: (route.method ?? "GET").toUpperCase(),
    handler: route.handler,
  }));
  const operations = Object.entries(routes).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, handler]) => {
      const pathname = decodeURIComponent(getApiUrl(path).pathname);

      return {
        method: method.toUpperCase(),
        pathname,
        matcher: toMatcher(pathname),
        handler: handler as AnyHandler,
      };
    }),
  );

  const fetchMock = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    let href: string;
    if (input instanceof URL) {
      href = input.href;
    } else if (typeof input === "string") {
      href = input;
    } else {
      href = input.url;
    }
    const url = new URL(href);
    const pathname = decodeURIComponent(url.pathname);
    const method = (init?.method ?? "GET").toUpperCase();
    const body: unknown =
      typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;

    requests.push({
      path: url.pathname,
      search: url.search,
      method,
      body,
    });

    const urlRoute = urls.find(
      (candidate) => candidate.url === href && candidate.method === method,
    );

    if (urlRoute) return urlRoute.handler();

    const operation =
      operations.find(
        (candidate) =>
          candidate.method === method && candidate.pathname === pathname,
      ) ??
      operations.find(
        (candidate) =>
          candidate.method === method && candidate.matcher.test(pathname),
      );

    if (!operation) {
      unhandled.push(`${method} ${url.pathname}`);

      return errorResponse(404, "unexpected request");
    }

    const reply: unknown = await operation.handler({
      body,
      search: url.searchParams,
      path: pathname,
    });

    return reply instanceof Response ? reply : jsonResponse(reply);
  };

  return { fetch: fetchMock, requests };
};
