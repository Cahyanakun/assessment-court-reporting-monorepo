import { Badge } from 'src/components/ui/badge';

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const getBadgeClass = (status: string) => {
    switch (status) {
      case 'NEW':
        return 'bg-slate-500/10 text-slate-500 border-slate-500/25 hover:bg-slate-500/20';
      case 'ASSIGNED':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/25 hover:bg-blue-500/20';
      case 'TRANSCRIBED':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/25 hover:bg-amber-500/20';
      case 'REVIEWED':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/25 hover:bg-purple-500/20';
      case 'COMPLETED':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25 hover:bg-emerald-500/20';
      default:
        return 'bg-slate-500/10 text-slate-500 border-slate-500/25 hover:bg-slate-500/20';
    }
  };

  return (
    <Badge variant="outline" className={getBadgeClass(status)}>
      {status}
    </Badge>
  );
}
