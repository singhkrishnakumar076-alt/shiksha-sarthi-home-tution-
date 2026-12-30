export const initial = { teachers: [], links: [], resources: [] };
export let backend = null;
export async function connect() {
  let config;
  if (import.meta.env.VITE_FIREBASE_CONFIG)
    config = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG);
  else {
    const res = await fetch("/__/firebase/init.json", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok || !res.headers.get("content-type")?.includes("json"))
      return false;
    config = await res.json();
  }
  if (
    !["projectId", "apiKey", "appId", "authDomain"].every(
      (k) => typeof config[k] === "string" && config[k].trim(),
    )
  )
    throw Error("Invalid Firebase configuration");
  backend = await import("./firebase.js");
  backend.init(config);
  return true;
}
