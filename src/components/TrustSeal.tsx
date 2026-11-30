import { Info } from 'lucide-react';

interface TrustSealProps {
  label: string;
  compact?: boolean;
}

export function TrustSeal({ label, compact = false }: TrustSealProps) {
  return (
    <div
      className={`official-seal-frame inline-flex items-center gap-2.5 rounded-xl bg-[#F7F3EA] text-[#182218] ${
        compact ? 'px-3 py-1.5' : 'px-4 py-2'
      }`}
    >
      <Info className="h-4 w-4 text-[#8F6B24] shrink-0" />
      <span className="font-serif text-xs sm:text-sm font-semibold tracking-tight text-[#182218]">
        {label}
      </span>
    </div>
  );
}
