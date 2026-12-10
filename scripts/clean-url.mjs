/**
 * Clean-up for destinations on sites we do not own, kept in its own module so
 * it can be tested without running the whole build.
 *
 * A link copied from a logged-in browser often lands on the site's login page
 * with the real page tucked into a "next" parameter, plus that site's own
 * campaign tracking (for example chatgpt.com/auth/login?next=/business-hub?utm_
 * source=openai...). Visitors then see a login form first, and the link carries
 * someone else's tracking. unwrapLoginWall() turns that into the page itself on
 * the same site, with no query string: a logged-in visitor goes straight there,
 * and a logged-out one still gets the site's own login prompt.
 *
 * Only login-shaped paths are touched, and only when the target is on the same
 * site. Every other link, including partner links that carry our own UTMs on
 * purpose, is returned exactly as authored.
 */

const LOGIN_PATH = /^\/(?:(?:auth|account|accounts|u|user|users)\/)?(?:log-?in|sign-?in)\/?$/i;
const UNWRAP_HOSTS = new Set(["chatgpt.com"]);
const NEXT_PARAMS = ["next", "redirect", "redirect_to", "redirect_url", "return_to", "returnTo", "returnUrl", "continue"];

export function unwrapLoginWall(raw) {
  let u;
  try { u = new URL(raw); } catch { return raw; }
  if (!UNWRAP_HOSTS.has(u.hostname) || !LOGIN_PATH.test(u.pathname)) return raw;
  for (const name of NEXT_PARAMS) {
    const value = u.searchParams.get(name);
    if (!value) continue;
    let target;
    try { target = new URL(value, u.origin); } catch { continue; }
    // Never follow a login page off to another site.
    if (target.origin !== u.origin) continue;
    // Do not unwrap into another login page.
    if (LOGIN_PATH.test(target.pathname)) continue;
    // The inner query is the site's own campaign state (utm_*, device ids):
    // drop it rather than publish it.
    target.search = "";
    target.hash = "";
    return target.toString();
  }
  return raw;
}
