import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

/**
 * Singleton socket — one connection for the entire app lifetime.
 *
 * Connecting to window.location.origin (the Vite dev server on :5000)
 * instead of http://localhost:3001 directly means the browser treats this
 * as a same-origin request.  The Vite proxy forwards /socket.io/* to the
 * Express/Socket.IO server on :3001, so the backend still receives the
 * connection — without any CORS issues.
 */
let _socket: Socket | null = null;

function getSocket(): Socket {
  if (!_socket) {
    _socket = io(import.meta.env.VITE_API_URL || window.location.origin, {
      // No credentials needed — auth is JWT via Bearer token in REST calls.
      // Keeping this false avoids the "wildcard + credentials" CORS error.
      withCredentials: false,
      // Prefer WebSocket upgrade; polling is the fallback during handshake.
      transports: ["websocket", "polling"],
      // Cap reconnection attempts to prevent an infinite polling storm.
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
    });

    _socket.on("connect_error", (err) => {
      console.warn("[Socket] Connection error:", err.message);
    });
  }
  return _socket;
}

/**
 * useSocket — join a room and subscribe to real-time events.
 *
 * @param room     The prefixed room string, e.g.
 *                   "thread_<threadId>"      → emits join_thread
 *                   "discussion_<groupId>"   → emits join_discussion
 *                 Pass null/undefined to skip joining (hook is still safe).
 * @param handlers Map of { eventName: callbackFn } to register while mounted.
 *
 * Examples:
 *   // Thread view
 *   useSocket(`thread_${threadId}`, {
 *     new_message:       (msg)       => ...,
 *     draft_updated:     ({ content }) => ...,
 *     question_finalized: ({ content }) => ...,
 *     vote_updated:      ({ target_id, count }) => ...,
 *   });
 *
 *   // Group dashboard
 *   useSocket(`discussion_${groupId}`, {
 *     subtopic_unlocked: () => ...,
 *     group_archived:    () => ...,
 *   });
 */
export const useSocket = (
  room: string | null | undefined,
  handlers: Record<string, (...args: any[]) => void> = {}
) => {
  // Always reflect the latest closures without re-running the effect
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const socket = getSocket();

    // -- Join the room -----------------------------------------------------
    const joinRoom = () => {
      if (!room) return;
      if (room.startsWith("thread_")) {
        socket.emit("join_thread", room.replace("thread_", ""));
      } else if (room.startsWith("discussion_")) {
        socket.emit("join_discussion", room.replace("discussion_", ""));
      }
    };

    if (socket.connected) {
      joinRoom();
    } else {
      // Once fires once and clears itself — safe for fast re-mounts
      socket.once("connect", joinRoom);
    }

    // -- Register per-event listeners --------------------------------------
    // We create a stable wrapped handler per event so we can remove *only*
    // this hook instance's listeners in cleanup (not all global listeners
    // for that event — which would break other mounted components).
    const wrappedHandlers: Record<string, (...args: any[]) => void> = {};
    for (const event of Object.keys(handlersRef.current)) {
      const wrapped = (...args: any[]) => {
        // Always read from the ref so stale closures are never a problem
        handlersRef.current[event]?.(...args);
      };
      wrappedHandlers[event] = wrapped;
      socket.on(event, wrapped);
    }

    // -- Cleanup on unmount or room change ---------------------------------
    return () => {
      // Leave the thread room (group rooms don't have a server-side leave)
      if (room?.startsWith("thread_")) {
        socket.emit("leave_thread", room.replace("thread_", ""));
      }

      // Remove exactly the handlers this effect registered
      for (const [event, handler] of Object.entries(wrappedHandlers)) {
        socket.off(event, handler);
      }

      // Prevent the pending connect listener from firing after unmount
      socket.off("connect", joinRoom);
    };
  }, [room]); // Re-run only when the room changes

  return { socket: getSocket() };
};
