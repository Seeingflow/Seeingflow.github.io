const portalOrigin = "https://staging.seeingflow.app";
const portalPaths = {
  customer: /^\/tenant\/[a-z][a-z0-9-]{2,39}\/project\/PRJ-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/?$/,
  partner: /^\/tenant\/[a-z][a-z0-9-]{2,39}\/?$/
};

export function signInDestination(value, portal) {
  if (!Object.hasOwn(portalPaths, portal)) return null;
  try {
    const url = new URL(value.trim());
    if (url.origin !== portalOrigin || url.username || url.password || !portalPaths[portal].test(url.pathname)) return null;
    return new URL(url.pathname.replace(/\/?$/, "/"), portalOrigin).href;
  } catch {
    return null;
  }
}

if (typeof document !== "undefined") {
  const requested = new URLSearchParams(window.location.search).get("portal");
  const portal = requested === "partner" ? "partner" : "customer";
  window.location.replace(new URL(`/portal/${portal}/`, portalOrigin));
}
