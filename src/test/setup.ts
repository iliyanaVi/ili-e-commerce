/// <reference types="vitest/jsdom" />
import { afterAll } from "vitest";

if (typeof jsdom !== "undefined") {
  const originalStorage = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );

  // Node's experimental localStorage can shadow jsdom's working implementation.
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: jsdom.window.localStorage,
  });

  afterAll(() => {
    if (originalStorage) {
      Object.defineProperty(globalThis, "localStorage", originalStorage);
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  });
}
