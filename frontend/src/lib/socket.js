import { io } from "socket.io-client";

const DEFAULT_BACKEND_URL = "http://localhost:5000";

const resolveBackendUrl = () => {
  const envUrl = import.meta.env.VITE_COLLABCODE_API_URL;
  if (envUrl && typeof envUrl === "string" && envUrl.trim().length > 0) {
    return envUrl.trim();
  }

  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    const isHttps = protocol === "https:";
    const defaultPort = isHttps ? "443" : "5000";
    return `${protocol}//${hostname}:${defaultPort}`;
  }

  return DEFAULT_BACKEND_URL;
};

export const socket = io(resolveBackendUrl(), {
  autoConnect: false,
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 500,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  withCredentials: true,
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket.connected || socket.active) {
    socket.disconnect();
  }
};

