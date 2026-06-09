import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from 'src/components/ui/card';
import { Badge } from 'src/components/ui/badge';
import StatusBadge from './StatusBadge';
import type { Job } from 'src/api/jobs';

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

  const getLocationBadgeClass = (type: string) => {
    return type === 'physical'
      ? 'bg-amber-500/10 text-amber-500 border-amber-500/25'
      : 'bg-blue-500/10 text-blue-500 border-blue-500/25';
  };

  return (
    <Card
      onClick={handleCardClick}
      className="cursor-pointer border-border bg-card hover:shadow-md transition-shadow duration-200"
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold text-foreground line-clamp-1">
          {job.case_name}
        </CardTitle>
        <StatusBadge status={job.status} />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Duration</span>
          <span className="font-medium text-foreground">{job.duration} min</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Location</span>
          <Badge variant="outline" className={getLocationBadgeClass(job.location_type)}>
            {job.location_type}
          </Badge>
        </div>
        <div className="border-t border-border pt-2 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground block">Reporter</span>
            <span className="font-medium text-foreground truncate block">
              {job.reporter ? job.reporter.name : '-'}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block">Editor</span>
            <span className="font-medium text-foreground truncate block">
              {job.editor ? job.editor.name : '-'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
