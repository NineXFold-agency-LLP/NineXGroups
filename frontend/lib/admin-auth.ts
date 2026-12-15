const ADMIN_AUTH_KEY = "admin_authenticated";

export function setAdminAuthenticated(): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
  }
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === "true";
}

export function clearAdminAuth(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
  }
}
