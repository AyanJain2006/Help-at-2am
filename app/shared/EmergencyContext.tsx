
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { io, Socket } from "socket.io-client";
import type { EmergencyRequest } from "./types";

const API_URL = "http://localhost:5000/api/requests";
const SOCKET_URL = "http://localhost:5000";

export type EmergencyNotification = {
  request: EmergencyRequest;
  eventId: string;
};

type EmergencyContextType = {
  requests: EmergencyRequest[];
  loading: boolean;
  notificationEvents: EmergencyNotification[];
  addRequest: (request: EmergencyRequest) => Promise<void>;
  updateRequest: (
    id: string,
    updates: Partial<EmergencyRequest>
  ) => Promise<void>;
};

const EmergencyContext = createContext<
  EmergencyContextType | undefined
>(undefined);

export function EmergencyProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [notificationEvents, setNotificationEvents] = useState<
    EmergencyNotification[]
  >([]);

  // Fetch existing requests from backend
  useEffect(() => {
    let active = true;

    async function fetchRequests() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch emergency requests.");
        }

        const result = await response.json();

        if (active) {
          setRequests(result.data || []);
        }
      } catch (error) {
        console.error("Fetch requests error:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchRequests();

    return () => {
      active = false;
    };
  }, []);

  // Connect to Socket.IO for real-time requests
  useEffect(() => {
    const socket: Socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("Connected to real-time notification server:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    socket.on(
      "new-emergency-request",
      (newRequest: EmergencyRequest) => {
        console.log("New emergency request received:", newRequest);

        setRequests((previous) => [
          newRequest,
          ...previous.filter((item) => item.id !== newRequest.id),
        ]);

        setNotificationEvents((previous) => [
          ...previous,
          {
            request: newRequest,
            eventId: `${newRequest.id}-${Date.now()}-${Math.random()}`,
          },
        ]);
      }
    );

    socket.on(
      "request-updated",
      (updatedRequest: EmergencyRequest) => {
        setRequests((previous) =>
          previous.map((item) =>
            item.id === updatedRequest.id ? updatedRequest : item
          )
        );
      }
    );

    return () => {
      socket.disconnect();
    };
  }, []);

  // Create request using POST API
  const addRequest = async (request: EmergencyRequest) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to submit emergency request."
      );
    }

    setRequests((previous) => [
      result.data,
      ...previous.filter((item) => item.id !== result.data.id),
    ]);
  };

  // Update request using PATCH API
  const updateRequest = async (
    id: string,
    updates: Partial<EmergencyRequest>
  ) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("security_token")
        : null;

    const response = await fetch(
      `${API_URL}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(updates),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to update emergency request."
      );
    }

    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? result.data : request
      )
    );
  };

  return (
    <EmergencyContext.Provider
      value={{
        requests,
        loading,
        notificationEvents,
        addRequest,
        updateRequest,
      }}
    >
      {children}
    </EmergencyContext.Provider>
  );
}

export function useEmergency() {
  const context = useContext(EmergencyContext);

  if (!context) {
    throw new Error(
      "useEmergency must be used inside EmergencyProvider"
    );
  }

  return context;
}
