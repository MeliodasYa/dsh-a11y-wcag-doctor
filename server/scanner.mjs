import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".py", ".java", ".php", ".rb", ".html", ".css", ".scss", ".json", ".yml", ".yaml", ".xml", ".xsl", ".sh", ".txt"]);
const BASENAMES = new Set(["robots.txt", "turbo.json", "package.json", "crontab"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  if (BASENAMES.has(base)) return true;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext, fileLabel = "") {
  let src = String(text || "");
  const base = path.basename(String(fileLabel || "").toLowerCase());
  const hashComment = ext === ".py" || ext === ".rb" || ext === ".yml" || ext === ".yaml" || ext === ".sh" || base === "robots.txt" || base === "crontab";
  if (!hashComment && ext !== ".html" && ext !== ".xml" && ext !== ".xsl") {
    src = src.replace(/(^|[ \t])\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  }
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#(?!\{).*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/Card.tsx") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext, fileLabel);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };
  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/<img\b[^>]*>/i.test(code) && !/\balt\s*=/i.test(code)) {
      push("A11Y_IMG_MISSING_ALT", "HIGH", i, 0,
        "<img> element omits an alt attribute, breaking screen readers (WCAG 1.1.1).",
        "Provide descriptive alt text or alt='' for purely decorative images.");
    }
    if (/<(?:div|span)\b[^>]*onClick\s*=/i.test(code) && !/role\s*=|tabIndex/i.test(code)) {
      push("A11Y_CLICKABLE_NON_SEMANTIC_DIV", "HIGH", i, 0,
        "Clickable <div>/<span> without role and keyboard support cannot be activated by keyboard-only users.",
        "Use a native <button type='button'> element instead.");
    }
    if (/outline\s*:\s*(?:none|0)\b/i.test(code) && !/:focus-visible/.test(full)) {
      push("A11Y_OUTLINE_NONE_REMOVES_FOCUS", "CRITICAL", i, 0,
        "outline: none removes keyboard focus indicators without a :focus-visible replacement (WCAG 2.4.7).",
        "Keep visible focus rings using :focus-visible { outline: 2px solid #0071E3; }.");
    }
    if (/<html\b(?![^>]*\blang\s*=)/i.test(code)) {
      push("A11Y_HTML_MISSING_LANG", "MEDIUM", i, 0,
        "<html> root omits lang attribute, causing screen readers to mispronounce page content (WCAG 3.1.1).",
        "Add <html lang='en'> (or appropriate BCP-47 locale).");
    }
    if (/user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?\b/i.test(code)) {
      push("A11Y_VIEWPORT_DISABLES_ZOOM", "HIGH", i, 0,
        "Viewport meta user-scalable=no or maximum-scale=1 blocks low-vision users from pinch-zooming (WCAG 1.4.4).",
        "Use <meta name='viewport' content='width=device-width, initial-scale=1'>.");
    }
  }
  return findings;
}
