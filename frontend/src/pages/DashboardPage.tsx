import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import useAuthStore from 'src/store/authStore';
import { getJobs, createJob } from 'src/api/jobs';
import JobCard from 'src/components/JobCard';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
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
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  // Fetch jobs
  const { data: jobs, isLoading, error } = useQuery({
    queryKey: ['jobs'],
    queryFn: getJobs,
  });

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
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseName.trim() || !duration) return;

    createMutation.mutate({
      case_name: caseName.trim(),
      duration: parseInt(duration, 10),
      location_type: locationType,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track legal court reporting workflows.
          </p>
        </div>

        {isAdmin && (
          <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 text-white hover:bg-indigo-700">
                Create Job
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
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

                {submitError && (
                  <p className="text-sm font-medium text-destructive">{submitError}</p>
                )}

                <DialogFooter className="pt-4">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || !caseName.trim() || !duration}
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
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center">
          <p className="text-lg font-medium text-muted-foreground">No jobs found</p>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin ? 'Click "Create Job" to get started.' : 'Check back later for assigned jobs.'}
          </p>
        </div>
      )}
    </div>
  );
}
