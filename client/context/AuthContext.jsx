import { createContext, useEffect, useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(
    JSON.parse(localStorage.getItem("authUser")) || null
  );
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);

  // ✅ Automatically attach token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      checkAuth();
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // ✅ Verify token on load
  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/api/auth/check");
      if (data.success) {
        setAuthUser(data.user);
        localStorage.setItem("authUser", JSON.stringify(data.user));
        connectSocket(data.user);
      }
    } catch (error) {
      console.error("Auth check failed:", error.response?.data || error);
      logout();
    }
  };

  // ✅ Login / Signup combined
  const login = async (state, credentials) => {
    try {
      // state is "login" or "register"
      const { data } = await axios.post(`/api/auth/${state}`, credentials);

      if (!data.success) {
        toast.error(data.message || "Authentication failed");
        return;
      }

      const user = data.user || data.userData; // backend may send either field
      if (!user || !data.token) {
        toast.error("Invalid response from server");
        return;
      }

      // Save everything locally
      setAuthUser(user);
      localStorage.setItem("authUser", JSON.stringify(user));
      setToken(data.token);
      localStorage.setItem("token", data.token);

      axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

      connectSocket(user);
      toast.success(state === "register" ? "Signup successful" : "Login successful");
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authUser");
    setAuthUser(null);
    setToken(null);
    setOnlineUsers([]);
    if (socket) socket.disconnect();
    toast.success("Logged out successfully");
  };

  const updateProfile = async (body) => {
    try {
      const { data } = await axios.put("/api/auth/update-profile", body);
      if (data.success) {
        setAuthUser(data.user);
        localStorage.setItem("authUser", JSON.stringify(data.user));
        toast.success("Profile updated successfully");
        return data.user;
      } else {
        toast.error(data.message || "Profile update failed");
        return null;
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error("Error updating profile");
      return null;
    }
  };

  const connectSocket = (userData) => {
    if (!userData || socket?.connected) return;

    const newSocket = io(backendUrl, {
      query: { userId: userData._id },
    });

    newSocket.connect();
    setSocket(newSocket);

    newSocket.on("getOnlineUsers", (userIds) => {
      setOnlineUsers(userIds);
    });
  };

  const value = {
    axios,
    authUser,
    setAuthUser,
    token,
    onlineUsers,
    socket,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ✅ Custom Hook
export const useAuth = () => useContext(AuthContext);
