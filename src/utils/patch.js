// Helpers for turning findings (line + patch) into something you can copy:
//   • buildPatchedCode  – the full file with every suggested fix applied
//   • buildUnifiedDiff  – a standard unified diff you can `git apply` / `patch -p1`
//   • copyText          – clipboard write with a fallback for non-secure contexts

function patchMap(lineCount, findings) {
  const map = new Map();
  findings.forEach((f) => {
    if (f.patch && f.line) {
      const idx = f.line - 1;
      if (idx >= 0 && idx < lineCount) map.set(idx, f.patch);
    }
  });
  return map;
}

export function buildPatchedCode(originalCode, findings) {
  const lines = originalCode.split("\n");
  const map = patchMap(lines.length, findings);
  return lines.map((l, i) => (map.has(i) ? map.get(i) : l)).join("\n");
}

export function buildUnifiedDiff(originalCode, findings, fileName = "snippet", context = 3) {
  const lines = originalCode.split("\n");
  const map = patchMap(lines.length, findings);
  const changed = [...map.keys()].sort((a, b) => a - b);
  if (changed.length === 0) return "";

  // Group nearby changes into hunks.
  const groups = [];
  changed.forEach((idx) => {
    const last = groups[groups.length - 1];
    if (last && idx - last[last.length - 1] <= context * 2) last.push(idx);
    else groups.push([idx]);
  });

  const out = [`--- a/${fileName}`, `+++ b/${fileName}`];
  let delta = 0; // how many lines earlier hunks added/removed

  groups.forEach((g) => {
    const start = Math.max(0, g[0] - context);
    const end = Math.min(lines.length - 1, g[g.length - 1] + context);
    const body = [];
    let oldCount = 0;
    let newCount = 0;

    for (let i = start; i <= end; i++) {
      oldCount++;
      if (map.has(i)) {
        body.push(`-${lines[i]}`);
        map.get(i).split("\n").forEach((p) => {
          body.push(`+${p}`);
          newCount++;
        });
      } else {
        body.push(` ${lines[i]}`);
        newCount++;
      }
    }

    out.push(`@@ -${start + 1},${oldCount} +${start + 1 + delta},${newCount} @@`);
    out.push(...body);
    delta += newCount - oldCount;
  });

  return out.join("\n") + "\n";
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}