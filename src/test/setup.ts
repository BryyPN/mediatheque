import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useAuthStore } from "@/features/auth";
import { resetBooks } from "./handlers";
import { server } from "./server";

// fetch de Node refuse les URL relatives (/api/...) : on les résout contre l'URL de jsdom.
const nodeFetch = globalThis.fetch;
globalThis.fetch = (input, init) =>
  nodeFetch(typeof input === "string" && input.startsWith("/") ? new URL(input, location.href) : input, init);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetBooks();
  useAuthStore.setState({ user: null });
  localStorage.clear();
});

afterAll(() => server.close());
