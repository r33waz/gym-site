import Cookies from "js-cookie";

const TRACKER_KEY = import.meta.env.VITE_SYSTEM_TRACKER_KEY;
const TRACKER_VALUE = import.meta.env.VITE_OBFUSCATED_VALUE;
const SIGNAL_EVENT =
  import.meta.env.VITE_SIGNAL_EVENT ?? "system-signal-change";
const EXPIRY_DAYS = Number(import.meta.env.VITE_SYSTEM_TRACKER_KEY_EXPIRY) || 7;

const channel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel("auth-signal")
    : null;
export const checkSystemSignal = (): boolean => {
  if (typeof window === "undefined") return false;
  return Cookies.get(TRACKER_KEY) === TRACKER_VALUE;
};

export const updateSystemSignal = (hasSignal: boolean) => {
  if (typeof window === "undefined") return;

  if (hasSignal) {
    Cookies.set(TRACKER_KEY, TRACKER_VALUE, {
      expires: Number(EXPIRY_DAYS) || 7,
      sameSite: "lax",
      secure: window.location.protocol === "https:",
      path: "/",
    });
  } else {
    Cookies.remove(TRACKER_KEY, { path: "/" });
  }
  window.dispatchEvent(new Event(SIGNAL_EVENT));
  channel?.postMessage("changed");
};

export const subscribeToSystemSignal = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(SIGNAL_EVENT, callback);
  window.addEventListener("focus", callback);
  document.addEventListener("visibilitychange", callback);
  channel?.addEventListener("message", callback);

  return () => {
    window.removeEventListener(SIGNAL_EVENT, callback);
    window.removeEventListener("focus", callback);
    document.removeEventListener("visibilitychange", callback);
    channel?.removeEventListener("message", callback);
  };
};