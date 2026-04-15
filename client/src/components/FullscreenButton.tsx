import { Expand, Shrink } from 'lucide-react';

interface FullscreenButtonProps {
  isFullscreen: boolean;
  label: string;
  onToggle: () => void;
}

export function FullscreenButton({ isFullscreen, label, onToggle }: FullscreenButtonProps) {
  return (
    <button type="button" className="btn btn-secondary btn-inline" onClick={() => void onToggle()}>
      {isFullscreen ? <Shrink size={16} /> : <Expand size={16} />}
      <span>{label}</span>
    </button>
  );
}
