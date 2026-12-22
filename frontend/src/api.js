const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
export const getModels = () => fetch(`${BASE}/models`).then((r) => r.json());
export async function predict(file, mode, classifier, split) {
  const f = new FormData();
  f.append("image", file);
  if (mode === "developer") { f.append("classifier", classifier); f.append("split", split); }
  let r;
  try { r = await fetch(`${BASE}/predict/${mode}`, { method: "POST", body: f }); }
  catch { throw { message: `Cannot reach the backend at ${BASE}. Is uvicorn running?` }; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const d = j.detail;
    throw typeof d === "object" && d?.message ? d : { message: typeof d === "string" ? d : `Request failed (${r.status})` };
  }
  return j;
}
