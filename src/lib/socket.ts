import { Server as SocketIOServer } from "socket.io";

/**
 * Global Socket.io instance — shared across API routes
 * Since Next.js API routes are serverless-like, we store the io instance
 * on globalThis to persist across hot reloads and route invocations.
 */

declare global {
  // eslint-disable-next-line no-var
  var _io: SocketIOServer | undefined;
}

/** Get or create the Socket.io server instance */
export function getIO(): SocketIOServer | null {
  return globalThis._io || null;
}

/** Set the Socket.io server instance (called from custom server) */
export function setIO(io: SocketIOServer) {
  globalThis._io = io;
}

/** Emit event to a specific team room */
export function emitToTeam(teamId: string, event: string, data: unknown) {
  const io = getIO();
  if (io) {
    io.to(`team:${teamId}`).emit(event, data);
  }
}

/** Emit event to all connected clients */
export function emitToAll(event: string, data: unknown) {
  const io = getIO();
  if (io) {
    io.emit(event, data);
  }
}
