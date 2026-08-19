const TOKEN_KEY = "recipebox_token";
const USER_KEY = "recipebox_user";

const usable = (value) => value && value !== "null" && value !== "undefined";

export const getStoredToken = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    return usable(token) ? token : null;
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!usable(raw)) return null;
    const user = JSON.parse(raw);
    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
};

export const setAuthData = (token, user) => {
  if (!usable(token) || !user) return clearAuthData();
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Authentication still works in Redux memory when persistent storage is unavailable.
  }
};

export const clearAuthData = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Storage may be disabled; in-memory auth state is still cleared.
  }
};
