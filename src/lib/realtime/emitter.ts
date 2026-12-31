import type { Server as SocketIOServer } from "socket.io";

declare global {
  var __tilluIo: SocketIOServer | undefined;
}

export function getSocketServer(): SocketIOServer | undefined {
  return globalThis.__tilluIo;
}

export function emitRealtimeEvent(
  room: string,
  event: string,
  payload: unknown
): boolean {
  const io = globalThis.__tilluIo;
  if (!io) return false;
  io.to(room).emit(event, payload);
  return true;
}

export function emitUserNotification(userId: string, payload: unknown): boolean {
  return emitRealtimeEvent(`user:${userId}`, "notification:new", payload);
}
