import "./loading.css"
import { CSSProperties } from "react";

export type spinnerVariant = "subtle" | "dark"

function LoadingSpinner({ variant }: { variant?: spinnerVariant }) {
  return (
    <div className={`loading-spinner ${variant === "dark" && "loading-spinner--darker"}`}/>
  );
}

export function Loading({ variant }: { variant?: spinnerVariant }) {
  return (
    <div className="loading-spinner-box">
      <LoadingSpinner variant={variant}/>
    </div>
  );
}

export function FullPageLoading({ variant, reason }: { variant?: spinnerVariant, reason: string }) {
  return (
    <div className="loading-spinner-page">
      <div className="loading-spinner-box">
        <LoadingSpinner variant={variant}/>
      </div>
      <div className="spin-reason">{reason}...</div>
    </div>
  );
}

export function FullBoxLoading({ variant }: { variant?: spinnerVariant }) {
  return (
    <div className="loading-spinner-full-box">
      <div className="loading-spinner-box">
        <LoadingSpinner variant={variant}/>
      </div>
    </div>
  );
}

export function ProgressBar({ processed, total }: { processed: number, total: number }) {
  const progress = total === 0 ? 0 : (processed / total) * 100;

  return (
    <div className="loading-bar" style={{ "--progress": progress } as CSSProperties}>
      {processed} / {total}
    </div>
  );
}