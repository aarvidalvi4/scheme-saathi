import { AlertCircle, CheckCircle2, Hourglass } from 'lucide-react';
import { EligibilityStatus } from '../data/schemes';

interface StatusIndicatorProps {
  status: EligibilityStatus;
  label: string;
}

export function StatusIndicator({ status, label }: StatusIndicatorProps) {
  if (status === 'eligible') {
    return (
      <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#DAE6D6] px-3 text-xs font-semibold text-[#285238] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'review') {
    return (
      <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F6E6D4] px-3 text-xs font-semibold text-[#B86221] whitespace-nowrap shrink-0">
        <Hourglass className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#B86221] bg-[#F7F3EA] px-3 text-xs font-semibold text-[#B86221] whitespace-nowrap shrink-0">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
