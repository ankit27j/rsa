import "@testing-library/jest-dom";

// Polyfill fetch/Request/Response/Headers for react-router.
import "whatwg-fetch";

// react-router expects TextEncoder/TextDecoder in some environments.
// Node provides them, but Jest+JSDOM may not.
// Use `require` here to avoid TS module-resolution/editor issues with `node:`
// specifiers in some setups.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { TextDecoder, TextEncoder } = require("util") as typeof import("util");

if (!globalThis.TextEncoder) {
  // Avoid TS lib.dom TextEncoder/TextDecoder typing mismatches in Jest.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).TextEncoder = TextEncoder;
}

if (!globalThis.TextDecoder) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).TextDecoder = TextDecoder;
}
