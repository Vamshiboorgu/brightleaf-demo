// Sign-in with lockout after repeated failures.
import { findAccount } from "./accounts.js";
import { getAttempts, setAttempts, roleFor } from "./store.js";

const WINDOW_MS = 60_000;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60_000;
const GENERIC = "Email or password is incorrect.";
const LOCKED = "Too many failed tries. Wait 15 minutes.";

export function login(email, password) {
  const account = findAccount(email);
  if (!account) return { error: GENERIC };

  const now = Date.now();
  const state = getAttempts(account.email);
  if (state.until > now) return { error: LOCKED };

  const fails = now - state.first < WINDOW_MS ? state.fails : 0;

  if (account.password !== password) {
    const count = fails + 1;
    setAttempts(account.email, {
      fails: count,
      first: fails === 0 ? now : state.first,
      until: count >= MAX_FAILS ? now + LOCK_MS : 0,
    });
    return { error: count >= MAX_FAILS ? LOCKED : GENERIC };
  }

  setAttempts(account.email, { fails: 0, first: 0, until: 0 });
  return {
    session: {
      email: account.email,
      name: account.name,
      role: roleFor(account.email, account.role),
    },
  };
}

// Only allow redirects that stay on this site.
export function safeNext(value) {
  if (!value) return null;
  try {
    const target = new URL(value, location.href);
    return target.origin === location.origin ? target.href : null;
  } catch {
    return null;
  }
}
