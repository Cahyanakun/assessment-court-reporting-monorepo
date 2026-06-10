import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, useQueries } from '@tanstack/react-query';
import useAuthStore from 'src/store/authStore';
import { getJobs, createJob } from 'src/api/jobs';
import { getPaymentByJob } from 'src/api/payments';
import JobCard from 'src/components/JobCard';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { FolderOpen } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from 'src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  // Form states
  const [caseName, setCaseName] = useState('');
  const [duration, setDuration] = useState('');
  const [locationType, setLocationType] = useState<'physical' | 'remote'>('physical');
  const [location, setLocation] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  // Fetch jobs
  const { data: jobs, isLoading, error } = useQuery({
    queryKey: ['jobs'],
    queryFn: getJobs,
  });

  // Fetch payments for completed jobs
  const completedJobs = jobs ? jobs.filter((job) => job.status === 'COMPLETED') : [];

  const paymentQueries = useQueries({
    queries: completedJobs.map((job) => ({
      queryKey: ['payments', job.id],
      queryFn: () => getPaymentByJob(job.id),
      enabled: !!jobs,
    })),
  });

  const getPaymentTotalForJob = (jobId: string, jobStatus: string) => {
    if (jobStatus !== 'COMPLETED') return null;
    const completedIdx = completedJobs.findIndex((j) => j.id === jobId);
    if (completedIdx === -1) return null;

    const query = paymentQueries[completedIdx];
    if (!query || !query.data || query.isLoading) return null;

    const payments = query.data;
    if (payments.length === 0) return null;

    return payments.reduce((sum, p) => sum + Number(p.amount), 0);
  };

  // Create job mutation
  const createMutation = useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      setSubmitError(err.response?.data?.message || err.message || 'Failed to create job');
    },
  });

  const resetForm = () => {
    setCaseName('');
    setDuration('');
    setLocationType('physical');
    setLocation('');
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseName.trim() || !duration) return;
    if (locationType === 'physical' && !location.trim()) return;
 
    createMutation.mutate({
      case_name: caseName.trim(),
      duration: parseInt(duration, 10),
      location_type: locationType,
      location: locationType === 'physical' ? location.trim() : null,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">
            Manage and track legal court reporting workflows.
          </p>
        </div>

        {isAdmin && (
          <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-accent text-white hover:bg-accent-hover">
                Create Job
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-surface border-border text-text-primary">
              <DialogHeader>
                <DialogTitle>Create New Job</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="case_name">Case Name</Label>
                  <Input
                    id="case_name"
                    placeholder="e.g. Smith v. Jones"
                    required
                    value={caseName}
                    onChange={(e) => setCaseName(e.target.value)}
                    disabled={createMutation.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    placeholder="e.g. 120"
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    disabled={createMutation.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location_type">Location Type</Label>
                  <Select
                    value={locationType}
                    onValueChange={(val: 'physical' | 'remote') => setLocationType(val)}
                    disabled={createMutation.isPending}
                  >
                    <SelectTrigger id="location_type">
                      <SelectValue placeholder="Select location type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="physical">Physical</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {locationType === 'physical' && (
                  <div className="space-y-2 animate-in fade-in duration-200">
                    <Label htmlFor="location">City / Location</Label>
                    <Input
                      id="location"
                      placeholder="e.g. Jakarta"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      disabled={createMutation.isPending}
                    />
                  </div>
                )}
 
                {submitError && (
                  <p className="text-sm font-medium text-destructive">{submitError}</p>
                )}
 
                <DialogFooter className="pt-4">
                  <Button
                    type="submit"
                    disabled={
                      createMutation.isPending ||
                      !caseName.trim() ||
                      !duration ||
                      (locationType === 'physical' && !location.trim())
                    }
                    className="bg-accent hover:bg-accent-hover text-white"
                  >
                    {createMutation.isPending ? 'Creating...' : 'Create Job'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-48 rounded-lg border border-border bg-card/50 p-6 space-y-4 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-6 w-32 bg-muted rounded" />
                <div className="h-6 w-16 bg-muted rounded" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-2/3 bg-muted rounded" />
              </div>
              <div className="border-t border-border pt-4 grid grid-cols-2 gap-4">
                <div className="h-8 bg-muted rounded" />
                <div className="h-8 bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive-foreground">
          <p className="font-semibold">Failed to load jobs</p>
          <p className="text-sm mt-1">{error.message}</p>
        </div>
      ) : jobs && jobs.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...jobs]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((job) => (
              <JobCard
                key={job.id}
                job={job}
                paymentTotal={getPaymentTotalForJob(job.id, job.status)}
              />
            ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 px-4 border border-dashed border-border rounded-xl min-h-[400px]">
          <FolderOpen className="h-12 w-12 text-text-secondary mb-4 opacity-70" />
          <h3 className="text-lg font-semibold text-text-secondary">No jobs available</h3>
          <p className="text-sm text-text-secondary mt-1">
            Jobs assigned to you will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
