// Browser only. Remembers the first landing URL's utm_* values for the visit.
const KEY = "salesforge_utm";
const PARAMS = ["source", "medium", "campaign", "term", "content"];

export function captureUtm() {
  try {
    if (sessionStorage.getItem(KEY) !== null) return;
    const query = new URLSearchParams(location.search);
    const utm = PARAMS.flatMap((p) => (query.get(`utm_${p}`) ? [[p, query.get(`utm_${p}`)]] : []));
    sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(utm)));
  } catch {
    // Storage blocked: the lead is sent without utm.
  }
}

export function salesforgeTracking() {
  captureUtm();
  let utm: Record<string, string> = {};
  try {
    utm = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
  } catch {}
  return { page: { url: location.href, title: document.title }, utm };
}
