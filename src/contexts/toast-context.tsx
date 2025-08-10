"use client";

import React, { createContext, ReactNode, useCallback, useContext, useState } from "react";
import { Toaster, ToasterProps, ToasterVariant, ToasterWrapper } from "@/components/toast/toast";

interface ToastContextType {
  showToast: (message: string, variant?: ToasterVariant) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToasterProps[]>([]);

  const showToast = useCallback((message: string, variant: ToasterVariant = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToasterWrapper>
        {toasts.map(({ id, message, variant }) => (
          <Toaster key={id} id={id} variant={variant} message={message} />
        ))}
      </ToasterWrapper>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context.showToast;
}
