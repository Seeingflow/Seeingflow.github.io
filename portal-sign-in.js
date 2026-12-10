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
  const label = `iEAM ${portal} portal`;
  document.title = `${label} | Seeingflow`;
  document.querySelector("#portal-title").textContent = label;
  const form = document.querySelector("#portal-link-form");
  const input = document.querySelector("#portal-link");
  const error = document.querySelector("#portal-link-error");
  form.hidden = false;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const destination = signInDestination(input.value, portal);
    if (destination) {
      window.location.assign(destination);
      return;
    }
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", error.id);
    input.focus();
  });
  input.addEventListener("input", () => {
    error.hidden = true;
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
  });
}
