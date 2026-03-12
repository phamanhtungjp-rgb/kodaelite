"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface NewMessageData {
  conversationId: string;
  content: string;
  role: string;
  customerName: string;
}

interface NewConversationData {
  id: string;
  customerName: string;
  channel: string;
}

interface StatsData {
  totalMessages: number;
  totalConversations: number;
  totalKnowledge: number;
}

/**
 * React hook for Socket.io real-time connection
 */
export function useSocket(teamId?: string) {
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; time: Date }>>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      if (teamId) socket.emit("join-team", teamId);
    });

    socket.on("disconnect", () => setConnected(false));

    // Auto-notification for new messages
    socket.on("new-message", (data: NewMessageData) => {
      setNotifications(prev => [
        { id: Date.now().toString(), text: `${data.customerName}: ${data.content.slice(0, 50)}`, time: new Date() },
        ...prev.slice(0, 9),
      ]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [teamId]);

  // Listen for specific events — returns cleanup function
  const onNewMessage = useCallback((cb: (data: NewMessageData) => void) => {
    const s = socketRef.current;
    if (!s) return () => {};
    s.on("new-message", cb);
    return () => { s.off("new-message", cb); };
  }, []);

  const onNewConversation = useCallback((cb: (data: NewConversationData) => void) => {
    const s = socketRef.current;
    if (!s) return () => {};
    s.on("new-conversation", cb);
    return () => { s.off("new-conversation", cb); };
  }, []);

  const onStatsUpdate = useCallback((cb: (data: StatsData) => void) => {
    const s = socketRef.current;
    if (!s) return () => {};
    s.on("stats-update", cb);
    return () => { s.off("stats-update", cb); };
  }, []);

  const onConversationClosed = useCallback((cb: (data: { conversationId: string }) => void) => {
    const s = socketRef.current;
    if (!s) return () => {};
    s.on("conversation-closed", cb);
    return () => { s.off("conversation-closed", cb); };
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  return {
    connected,
    notifications,
    clearNotifications,
    onNewMessage,
    onNewConversation,
    onStatsUpdate,
    onConversationClosed,
    socket: socketRef.current,
  };
}
