import { useSelector, useDispatch } from "react-redux";
import { setCredentials, logout, setLoading } from "../store/authSlice";
import { loginApi, registerApi, logoutApi } from "../api/auth.api";

export function useAuth() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.auth);
  async function authenticate(request, data) {
    dispatch(setLoading(true));
    try {
      const result = await request(data);
      dispatch(setCredentials(result));
      return result;
    } finally {
      dispatch(setLoading(false));
    }
  }
  return {
    ...state,
    login: (data) => authenticate(loginApi, data),
    register: (data) => authenticate(registerApi, data),
    logout: async () => {
      await logoutApi();
      dispatch(logout());
    },
  };
}
export default useAuth;
