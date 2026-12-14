// Page guard. Call before rendering; the page stops if the permission is missing.
import { getSession } from "./store.js";
import { can } from "./rbac.js";

const root = document.body.dataset.root || "./";

export async function guard(action) {
  const session = getSession();
  if (can(session, action)) return session;

  if (!session) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace(`${root}login/?next=${next}`);
  } else {
    location.replace(`${root}403/`);
  }
  await new Promise(() => {});
}
