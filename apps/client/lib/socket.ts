import { io, Socket } from "socket.io-client";

// Replace with your backend URL
const SOCKET_URL = "http://localhost:5000";

export const socket: Socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
});