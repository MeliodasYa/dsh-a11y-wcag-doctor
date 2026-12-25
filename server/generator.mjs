function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}
export function generate({ input = "focusColor=#0071E3 ringWidthPx=2" } = {}) {
  const kv = parseKv(input);
  const focusColor = kv.focusColor || "#0071E3";
  const ringWidthPx = Number(kv.ringWidthPx || 2);
  if (!/^#[0-9a-fA-F]{6}$/.test(focusColor) || !Number.isInteger(ringWidthPx) || ringWidthPx < 2 || ringWidthPx > 6) {
    return { ok: false, error: "focusColor must be #RRGGBB and ringWidthPx 2..6." };
  }
  const lines = [
    ":focus-visible {",
    "  outline: " + ringWidthPx + "px solid " + focusColor + ";",
    "  outline-offset: 2px;",
    "}",
    ".skip-link { position: absolute; left: -9999px; }",
    ".skip-link:focus-visible { position: fixed; top: 8px; left: 8px; z-index: 9999; padding: 8px 14px; background: #fff; color: #111; }",
  ];
  return { ok: true, focusColor, ringWidthPx, code: lines.join("\n") + "\n" };
}
