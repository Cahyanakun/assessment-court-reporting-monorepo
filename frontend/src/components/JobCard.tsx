import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from 'src/components/ui/card';
import { Badge } from 'src/components/ui/badge';
import StatusBadge from './StatusBadge';
import type { Job } from 'src/api/jobs';

interface JobCardProps {
  job: Job;
  paymentTotal?: number | null;
}

export default function JobCard({ job, paymentTotal }: JobCardProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

  const getLocationBadgeClass = (type: string) => {
    return type === 'physical'
      ? 'bg-amber-500/10 text-amber-500 border-amber-500/25'
      : 'bg-blue-500/10 text-blue-500 border-blue-500/25';
  };

  const getLeftBorderColor = (status: string, hovered: boolean) => {
    switch (status) {
      case 'NEW':
        return hovered ? '#94A3B8' : '#64748B';
      case 'ASSIGNED':
        return hovered ? '#60A5FA' : '#3B82F6';
      case 'TRANSCRIBED':
        return hovered ? '#FBBF24' : '#F59E0B';
      case 'REVIEWED':
        return hovered ? '#C084FC' : '#A855F7';
      case 'COMPLETED':
        return hovered ? '#4ADE80' : '#22C55E';
      default:
        return 'transparent';
    }
  };

  const formatIDR = (value: number) => {
    let formatted = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
    return formatted.replace('Rp', 'IDR').trim();
  };

  const hasValidPayment = typeof paymentTotal === 'number' && !isNaN(paymentTotal) && paymentTotal > 0;

  return (
    <Card
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        borderLeft: `4px solid ${getLeftBorderColor(job.status, isHovered)}`,
      }}
      className="cursor-pointer border-y border-r border-border bg-surface transition-all duration-300 ease-in-out transform hover:scale-[1.02] shadow-sm hover:shadow-lg"
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-7 pb-3">
        <CardTitle className="text-lg font-bold text-text-primary line-clamp-1">
          {job.case_name}
        </CardTitle>
        <StatusBadge status={job.status} />
      </CardHeader>
      <CardContent className="p-7 pt-0 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Duration</span>
          <span className="font-medium text-text-primary">{job.duration} min</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Location</span>
          <Badge variant="outline" className={getLocationBadgeClass(job.location_type)}>
            {job.location_type}
          </Badge>
        </div>
        <div className="border-t border-border pt-3 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-text-secondary block">Reporter</span>
            <span className="font-medium text-text-primary truncate block">
              {job.reporter ? job.reporter.name : '-'}
            </span>
          </div>
          <div>
            <span className="text-text-secondary block">Editor</span>
            <span className="font-medium text-text-primary truncate block">
              {job.editor ? job.editor.name : '-'}
            </span>
          </div>
        </div>

        {job.status === 'COMPLETED' && (
          <div className="border-t border-border pt-3 mt-3">
            {hasValidPayment ? (
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary font-medium">Total Payout</span>
                <span className="font-bold text-[#6C63FF]">{formatIDR(paymentTotal!)}</span>
              </div>
            ) : (
              <p className="text-xs text-text-secondary italic text-center">
                Payment not calculated yet
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
