import { useEffect, useState } from "react";

import type { VisibleFlashNotification } from "./flashNotificationStore";
import styles from "./FlashNotication.module.css";
import { useFlashNotificationStore } from "./flashNotificationStore";

export function FlashNotication() {
  const notifications = useFlashNotificationStore(
    (state) => state.notifications,
  );
  const dismiss = useFlashNotificationStore((state) => state.dismiss);

  return (
    <div className={styles.stack}>
      {[...notifications].reverse().map((notification) => (
        <Notification
          key={notification.id}
          notification={notification}
          dismiss={dismiss}
        />
      ))}
    </div>
  );
}

function Notification({
  notification,
  dismiss,
}: Readonly<{
  notification: VisibleFlashNotification;
  dismiss: (id: number) => void;
}>) {
  const { id, message, variant = "info" } = notification;
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setIsExiting(true), 2750);
    const timer = window.setTimeout(() => dismiss(id), 3000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(timer);
    };
  }, [dismiss, id]);

  return (
    <div
      className={`${styles.notificationSlot} ${isExiting ? styles.exiting : ""}`}
    >
      <div className={styles.slotContent}>
        <div className={`${styles.notification} ${styles[variant]}`}>
          <output
            role={variant === "error" ? "alert" : undefined}
            aria-atomic="true"
          >
            {message}
          </output>
          <button
            className={styles.close}
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismiss(id)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </div>
    </div>
  );
}
