import api, { loginUser as _loginUser, registerUser as _registerUser } from "@/services/api";
export const loginUser = (payload) => _loginUser(payload);
export const registerUser = (payload) => _registerUser(payload);
export default api;
