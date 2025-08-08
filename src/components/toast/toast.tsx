"use client";

import React, { ReactNode } from "react";
import "./toast.css"

export type ToasterVariant = "success" | "error" | "info";

export interface ToasterProps {
  id: number;
  message: string;
  variant: ToasterVariant
}

export function ToasterWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="toast-wrapper">
      {children}
    </div>
  );
}

export function Toaster({ message, variant }: ToasterProps) {
  return (
    <div className={`toast round-border toast-${variant}`}>
      {message}
    </div>
  );
}
