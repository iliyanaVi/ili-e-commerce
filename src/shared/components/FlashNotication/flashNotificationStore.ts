import { create } from "zustand";

export type FlashNotificationVariant = "success" | "error" | "info" | "warning";

export type FlashNotification = {
  message: string;
  variant?: FlashNotificationVariant;
};

export type VisibleFlashNotification = FlashNotification & { id: number };

type FlashNotificationStore = {
  notifications: VisibleFlashNotification[];
  show: (notification: FlashNotification) => void;
  dismiss: (id: number) => void;
};

let nextNotificationId = 0;

export const useFlashNotificationStore = create<FlashNotificationStore>(
  (set) => ({
    notifications: [],
    show: (notification) =>
      set((state) => ({
        notifications: [
          ...state.notifications,
          { ...notification, id: nextNotificationId++ },
        ],
      })),
    dismiss: (id) =>
      set((state) => ({
        notifications: state.notifications.filter((item) => item.id !== id),
      })),
  }),
);

export function showFlashNotification(notification: FlashNotification) {
  useFlashNotificationStore.getState().show(notification);
}
