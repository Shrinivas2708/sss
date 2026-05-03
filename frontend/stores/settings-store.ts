import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AppSettings {
  // Server URLs
  apiBaseUrl: string;
  graphqlUrl: string;
  websocketUrl: string;
  sseUrl: string;
  socketioUrl: string;

  // UI
  theme: "light" | "dark" | "system";

  // Request behavior
  requestTimeout: number; // milliseconds
  autoSaveRequests: boolean;
  prettifyResponse: boolean;

  // Developer experience
  showRequestTiming: boolean;
  logRequests: boolean;
}

export const defaultSettings: AppSettings = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
  graphqlUrl: "http://localhost:5001/api/graphql",
  websocketUrl: "ws://localhost:5002",
  sseUrl: "http://localhost:5000/api/sse/stream",
  socketioUrl: "http://localhost:5003",
  theme: "system",
  requestTimeout: 30000,
  autoSaveRequests: true,
  prettifyResponse: true,
  showRequestTiming: true,
  logRequests: false,
};

interface SettingsState {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      resetSettings: () =>
        set({
          settings: defaultSettings,
        }),
    }),
    {
      name: "apilabs-settings",
      version: 1,
    },
  ),
);
