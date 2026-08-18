const BOOT_STYLES = [
  "html,body{margin:0;background:#050b0e;color:#dcebf0;font-family:Inter,ui-sans-serif,system-ui,sans-serif}",
  "#root,.studio-boot{min-height:100vh;background:#050b0e}",
  ".studio-boot-header{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 16px;border-bottom:1px solid #183039}",
  ".studio-boot-mark{width:40px;height:40px;display:grid;place-items:center;color:#06130f;background:#28dbaf;border-radius:8px;font:bold 13px ui-monospace,SFMono-Regular,monospace}",
  ".studio-boot-header small{display:block;color:#9db4bb;font:11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.08em}",
  ".studio-boot-header strong{display:block;margin-top:2px;color:#edf7f9;font-size:15px}",
  ".studio-boot-body{display:grid;justify-items:start;gap:10px;padding:28px 20px}",
  ".studio-boot-body span{color:#49d6b1;font:11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.14em}",
  ".studio-boot-body strong{color:#e8f4f6;font-size:18px}",
  ".studio-boot-bar{width:min(280px,70vw);height:4px;overflow:hidden;background:#123038;border-radius:99px}",
  ".studio-boot-bar>i{display:block;width:40%;height:100%;background:#28dbaf;animation:studio-boot 1.1s ease-in-out infinite}",
  "@keyframes studio-boot{0%{transform:translateX(-120%)}100%{transform:translateX(280%)}}",
].join("");

export function studioDocumentHtml(): string {
  return `<!doctype html><html><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="theme-color" content="#071014"/><title>INM Studio</title><style>${BOOT_STYLES}</style><link rel="stylesheet" href="/main.css"/></head><body><div id="root">${studioBootMarkup()}</div><script type="module" src="/main.js"></script></body></html>`;
}

export function studioBootMarkup(projectId?: string | null, view?: string | null): string {
  const place = view && projectId ? `${view} · ${projectId}` : projectId ?? "Workspace";
  const title = projectId ? "Opening project" : "INM Studio";
  const crumb = projectId
    ? `INM Studio / <code>${escapeHtml(projectId)}</code>`
    : "INM Studio";
  return `<div class="studio-boot" data-testid="studio-first-paint"><header class="studio-boot-header"><div class="studio-boot-mark">INM</div><div><small>${crumb}</small><strong>${title}</strong></div></header><div class="studio-boot-body"><span>LOADING</span><strong>${escapeHtml(place)}</strong><div class="studio-boot-bar" aria-hidden="true"><i></i></div></div></div>`;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
