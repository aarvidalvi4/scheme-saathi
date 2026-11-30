interface AudioWaveformProps {
  active: boolean;
  bars?: number;
  size?: 'sm' | 'md';
}

const BAR_HEIGHTS = [48, 82, 60, 96, 52, 86, 44, 74, 92, 56, 78, 46];

export function AudioWaveform({
  active,
  bars = 8,
  size = 'sm',
}: AudioWaveformProps) {
  const heightClass = size === 'sm' ? 'h-4' : 'h-7';
  const widthClass = size === 'sm' ? 'w-[3px]' : 'w-1';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[3px] ${heightClass}`}
    >
      {Array.from({ length: bars }).map((_, idx) => {
        const basePct = BAR_HEIGHTS[idx % BAR_HEIGHTS.length];
        return (
          <span
            key={idx}
            style={{
              height: active ? `${basePct}%` : `${Math.max(28, Math.round(basePct * 0.45))}%`,
              animationDelay: `${idx * 95}ms`,
            }}
            className={`${widthClass} rounded-full transition-colors duration-200 ${
              active
                ? 'bg-[#3C6E47] waveform-bar-active'
                : 'bg-[#768652]/65'
            }`}
          />
        );
      })}
    </span>
  );
}
