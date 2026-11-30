import { Volume2, Square } from 'lucide-react';
import { AudioWaveform } from './AudioWaveform';

interface ListenButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
  listenLabel: string;
  stopLabel: string;
  variant?: 'neutral' | 'spruce';
}

export function ListenButton({
  isPlaying,
  onToggle,
  listenLabel,
  stopLabel,
  variant = 'neutral',
}: ListenButtonProps) {
  const baseStyles =
    variant === 'spruce'
      ? isPlaying
        ? 'bg-[#2E4732] text-[#F7F3EA] border-[#2E4732]'
        : 'bg-[#EADFC9] text-[#182218] border-[#DDD1B8] hover:bg-[#E4D9C3]'
      : isPlaying
      ? 'bg-[#2E4732] text-[#F7F3EA] border-[#2E4732]'
      : 'bg-[#EADFC9] text-[#182218] border-[#DDD1B8] hover:bg-[#E4D9C3]';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732] ${baseStyles}`}
    >
      {isPlaying ? (
        <Square className="h-4 w-4 fill-current shrink-0" />
      ) : (
        <Volume2 className="h-4 w-4 shrink-0" />
      )}
      <span>{isPlaying ? stopLabel : listenLabel}</span>
      {isPlaying && <AudioWaveform active={true} bars={5} size="sm" />}
    </button>
  );
}
