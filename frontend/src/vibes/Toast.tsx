import { useEffect, useRef, useState } from "react";
import { COLORS } from "../constants/colors";

export type ToastVariant = "success" | "error";

export interface ToastMessage {
  message: string;
  variant: ToastVariant;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;

  const isError = toast.variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live="polite"
      style={{
        position: "fixed",
        right: "24px",
        bottom: "24px",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: "280px",
        maxWidth: "420px",
        padding: "14px 16px",
        borderRadius: "8px",
        background: isError ? COLORS.danger : COLORS.success,
        color: "white",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
      }}
    >
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
        style={{
          border: "none",
          background: "transparent",
          color: "white",
          fontSize: "20px",
          lineHeight: 1,
          cursor: "pointer",
          padding: 0,
        }}
      >
        ×
      </button>
    </div>
  );
}

export function useToast(duration = 3500) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timeoutRef = useRef<number | undefined>();

  const dismissToast = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = undefined;
    setToast(null);
  };

  const showToast = (message: string, variant: ToastVariant = "success") => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setToast({ message, variant });
    timeoutRef.current = window.setTimeout(() => {
      setToast(null);
      timeoutRef.current = undefined;
    }, duration);
  };

  useEffect(() => dismissToast, []);

  return { toast, showToast, dismissToast };
}
