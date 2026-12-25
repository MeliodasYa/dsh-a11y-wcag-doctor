import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 WCAG A11y flaws", () => {
  const dirty = [
    "<html><meta name='viewport' content='width=device-width, user-scalable=no'>",
    "<img src='/a.png'/><div onClick={go}>Go</div>",
    "button:focus { outline: none; }",
  ].join("\n");
  assert.equal(new Set(scanText(dirty, "Card.tsx").map((f) => f.ruleId)).size, 5);
  assert.equal(scanText(generate().code, "a11y.css").length, 0);
});

test("generator validates ringWidthPx >= 2 and emits :focus-visible CSS", () => {
  assert.equal(generate({ input: "ringWidthPx=0" }).ok, false);
  const res = generate({ input: "focusColor=#0071E3 ringWidthPx=2" });
  assert.equal(res.ok, true);
  assert.equal(res.code.includes(":focus-visible"), true);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({ inject: (deps, fn) => {
    if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
    if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
  }});
  let status = 0; const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-a11y-wcag-doctor/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-a11y-wcag-doctor/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200); assert.equal(tools.size, 2);
});
