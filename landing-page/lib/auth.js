export const TOKEN_KEY = "access_token";
export const setToken = (token) => {
    try {
        localStorage.setItem(TOKEN_KEY, token);
        if (typeof document !== "undefined") {
            document.cookie = `${TOKEN_KEY}=${token}; Path=/; Max-Age=${60 * 60 * 24 * 7}`;
        }
    }
    catch (e) {
        // ignore
    }
};
export const removeToken = () => {
    try {
        localStorage.removeItem(TOKEN_KEY);
        if (typeof document !== "undefined") {
            document.cookie = `${TOKEN_KEY}=; Path=/; Max-Age=0`;
        }
    }
    catch (e) {
        // ignore
    }
};
export const getToken = () => {
    try {
        if (typeof window !== "undefined") {
            return localStorage.getItem(TOKEN_KEY) || null;
        }
        return null;
    }
    catch (e) {
        return null;
    }
};
export const isAuthenticated = () => !!getToken();
