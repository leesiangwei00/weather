interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="animate-fade-in rounded-2xl border border-rose-300/60 bg-rose-500/90 px-4 py-3
        text-sm font-medium text-white shadow-md"
    >
      {message}
    </div>
  );
}
