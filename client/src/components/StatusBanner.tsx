interface StatusBannerProps {
  kind: 'error' | 'warning' | 'success';
  message: string;
}

export function StatusBanner({ kind, message }: StatusBannerProps) {
  return <div className={`status-banner is-${kind}`}>{message}</div>;
}
