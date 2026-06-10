import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJobById, assignReporter, assignEditor, updateStatus } from 'src/api/jobs';
import { suggestReporters, getEditors } from 'src/api/users';
import StatusBadge from 'src/components/StatusBadge';
import { Button } from 'src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'src/components/ui/card';
import { Badge } from 'src/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import { Clock, MapPin, UserCheck, Users, Briefcase, CheckCircle2 } from 'lucide-react';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedEditorId, setSelectedEditorId] = useState<string>('');

  const formatIDR = (value: number) => {
    let formatted = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
    return formatted.replace('Rp', 'IDR').trim();
  };

  if (!id) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-medium text-destructive">Invalid Job ID</p>
      </div>
    );
  }

  // Fetch queries
  const {
    data: job,
    isLoading: isJobLoading,
    error: jobError,
  } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
  });

  const {
    data: suggestions,
    isLoading: isSuggestionsLoading,
  } = useQuery({
    queryKey: ['reporters-suggest', id],
    queryFn: () => suggestReporters(id),
    enabled: job?.status === 'NEW',
  });

  const {
    data: editors,
    isLoading: isEditorsLoading,
  } = useQuery({
    queryKey: ['editors'],
    queryFn: getEditors,
    enabled: job?.status === 'TRANSCRIBED',
  });

  // Mutations
  const assignReporterMutation = useMutation({
    mutationFn: (reporterId: string) => assignReporter(id, reporterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const assignEditorMutation = useMutation({
    mutationFn: (editorId: string) => assignEditor(id, editorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (nextStatus: string) => updateStatus(id, nextStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  if (isJobLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <svg
            className="h-8 w-8 animate-spin text-indigo-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span className="text-muted-foreground text-sm font-medium">Loading job details...</span>
        </div>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive-foreground">
        <p className="font-semibold">Failed to load job details</p>
        <p className="text-sm mt-1">{jobError?.message || 'Job not found'}</p>
        <Button onClick={() => navigate('/')} className="mt-4">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  // Next status determination
  let nextStatus: string | null = null;
  let statusButtonLabel = '';

  if (job.status === 'ASSIGNED') {
    nextStatus = 'TRANSCRIBED';
    statusButtonLabel = 'Mark as Transcribed';
  } else if (job.status === 'TRANSCRIBED') {
    nextStatus = 'REVIEWED';
    statusButtonLabel = 'Mark as Reviewed';
  } else if (job.status === 'REVIEWED') {
    nextStatus = 'COMPLETED';
    statusButtonLabel = 'Mark as Completed';
  }

  const handleUpdateStatus = () => {
    if (nextStatus) {
      updateStatusMutation.mutate(nextStatus);
    }
  };

  const handleAssignEditor = () => {
    if (selectedEditorId) {
      assignEditorMutation.mutate(selectedEditorId);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 border-border">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-text-primary">{job.case_name}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-text-secondary mt-2 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-text-secondary">
              <Clock className="h-4 w-4" /> {job.duration} mins
            </span>
            <span className="flex items-center gap-1.5 text-text-secondary">
              <MapPin className="h-4 w-4" />{' '}
              <span className="capitalize">
                {job.location_type === 'physical' && job.location
                  ? `physical • ${job.location}`
                  : `${job.location_type} location`}
              </span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {nextStatus && (
            <Button
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending}
              className="bg-accent text-white hover:bg-accent-hover"
            >
              {updateStatusMutation.isPending ? 'Updating...' : statusButtonLabel}
            </Button>
          )}

          {job.status === 'COMPLETED' && (
            <Button
              onClick={() => navigate(`/jobs/${job.id}/payment`)}
              className="bg-transparent border-2 border-success text-success hover:bg-success hover:text-white transition-all duration-300 transform hover:scale-[1.02] shadow-sm hover:shadow-md active:scale-95"
            >
              View Payment
            </Button>
          )}

          <Button variant="outline" className="border-border text-text-primary bg-surface hover:bg-surface-2" onClick={() => navigate('/')}>
            Back
          </Button>
        </div>
      </div>

      {job.status === 'COMPLETED' ? (
        <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom duration-300">
          <Card className="border-border bg-surface text-text-primary shadow-md">
            <CardHeader className="text-center pb-4 border-b border-border">
              <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2 text-success">
                <CheckCircle2 className="h-7 w-7 text-success" /> Job Completed
              </CardTitle>
              <CardDescription className="text-text-secondary mt-1">
                This job has been completed. Review the final team details below.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {/* Reporter details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Court Reporter
                </h4>
                {job.reporter ? (
                  <div className="rounded-xl border border-border bg-surface-2 p-5 space-y-2">
                    <span className="font-bold text-lg text-text-primary block">
                      {job.reporter.name}
                    </span>
                    <div className="text-sm text-text-secondary space-y-1">
                      <p>Email: {job.reporter.email}</p>
                      <p>Location: 📍 {job.reporter.location || 'No location set'}</p>
                      <p>Rate: {formatIDR(job.reporter.rate)}/min</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-text-secondary italic">No reporter assigned</p>
                )}
              </div>

              {/* Editor details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Editor
                </h4>
                {job.editor ? (
                  <div className="rounded-xl border border-border bg-surface-2 p-5 space-y-2">
                    <span className="font-bold text-lg text-text-primary block">
                      {job.editor.name}
                    </span>
                    <div className="text-sm text-text-secondary space-y-1">
                      <p>Email: {job.editor.email}</p>
                      <p>Flat Fee: {formatIDR(job.editor.rate)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-text-secondary italic">No editor assigned</p>
                )}
              </div>

              {/* Button */}
              <div className="pt-4 border-t border-border flex justify-center">
                <Button
                  onClick={() => navigate(`/jobs/${job.id}/payment`)}
                  className="bg-transparent border-2 border-accent text-accent hover:bg-accent hover:text-white px-8 py-6 text-base font-semibold w-full transition-all duration-300 transform hover:scale-[1.02] shadow-sm hover:shadow-md active:scale-[0.98]"
                >
                  View Payment Details
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left/Middle side detailed panels */}
          <div className="lg:col-span-2 space-y-8">
            {/* Assign Reporter Section (only if status is NEW) */}
            {job.status === 'NEW' && (
              <Card className="border-border bg-surface text-text-primary">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-text-primary">
                    <Users className="h-5 w-5 text-accent" /> Assign Reporter
                  </CardTitle>
                  <CardDescription className="text-text-secondary">
                    Select a court reporter to assign to this job. Suggested reporters are recommended based on availability and location.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {isSuggestionsLoading ? (
                    <p className="text-sm text-text-secondary animate-pulse">Loading suggestions...</p>
                  ) : suggestions ? (
                    <div className="space-y-6">
                      {/* Suggested list */}
                      <div>
                        <h3 className="text-sm font-semibold mb-3 text-success flex items-center gap-1.5">
                          <UserCheck className="h-4 w-4" /> Suggested Reporters
                        </h3>
                        {suggestions.suggested.length > 0 ? (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {suggestions.suggested.map((rep) => (
                              <div
                                key={rep.id}
                                onClick={() => !assignReporterMutation.isPending && assignReporterMutation.mutate(rep.id)}
                                className="group cursor-pointer rounded-lg border border-success/30 bg-success/5 hover:bg-success/10 hover:border-accent p-4 transition-all duration-200"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-sm text-text-primary group-hover:text-accent">{rep.name}</span>
                                  <Badge variant="outline" className="bg-success/10 text-success border-success/25">
                                    Available
                                  </Badge>
                                </div>
                                <p className="text-xs text-text-secondary mt-2 flex items-center gap-1">
                                  📍 {rep.location || 'No location set'}
                                </p>
                                <p className="text-xs font-medium text-success mt-1">
                                  Rate: {formatIDR(rep.rate)}/min
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-text-secondary italic">No ideal suggestions found.</p>
                        )}
                      </div>

                      {/* Others list */}
                      <div>
                        <h3 className="text-sm font-semibold mb-3 text-text-secondary">Other Reporters</h3>
                        {suggestions.others.length > 0 ? (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {suggestions.others.map((rep) => (
                              <div
                                key={rep.id}
                                onClick={() => !assignReporterMutation.isPending && assignReporterMutation.mutate(rep.id)}
                                className="group cursor-pointer rounded-lg border border-border bg-surface-2 hover:bg-surface-2/80 hover:border-accent p-4 transition-all duration-200"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-sm text-text-primary group-hover:text-accent">{rep.name}</span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      rep.availability
                                        ? 'bg-success/10 text-success border-success/25'
                                        : 'bg-danger/10 text-danger border-danger/25'
                                    }
                                  >
                                    {rep.availability ? 'Available' : 'Unavailable'}
                                  </Badge>
                                </div>
                                <p className="text-xs text-text-secondary mt-2 flex items-center gap-1">
                                  📍 {rep.location || 'No location set'}
                                </p>
                                <p className="text-xs font-medium text-text-secondary mt-1">
                                  Rate: {formatIDR(rep.rate)}/min
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-text-secondary italic">No other reporters found.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-text-secondary">Failed to load reporter suggestions</p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Reporter Assigned Section (only if status is ASSIGNED) */}
            {job.status === 'ASSIGNED' && (
              <Card className="border-border bg-surface text-text-primary">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-text-primary">
                    <UserCheck className="h-5 w-5 text-accent" /> Reporter Assigned
                  </CardTitle>
                  <CardDescription className="text-text-secondary">
                    A court reporter has been assigned to this job and is currently working on it.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Assigned Reporter
                    </h4>
                    {job.reporter ? (
                      <div className="rounded-lg border border-border bg-surface-2 p-4">
                        <span className="font-semibold text-sm text-text-primary block">
                          {job.reporter.name}
                        </span>
                        <span className="text-xs text-text-secondary block mt-0.5">
                          {job.reporter.email}
                        </span>
                        {job.reporter.location && (
                          <span className="text-xs text-text-secondary block mt-1">
                            Location: 📍 {job.reporter.location}
                          </span>
                        )}
                        <span className="text-xs text-text-secondary block mt-1">
                          Rate: {formatIDR(job.reporter.rate)}/min
                        </span>
                      </div>
                    ) : (
                      <p className="text-sm text-text-secondary italic">No reporter details available</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Ready to Complete Section (only if status is REVIEWED) */}
            {job.status === 'REVIEWED' && (
              <Card className="border-border bg-surface text-text-primary">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-text-success">
                    <CheckCircle2 className="h-5 w-5 text-success" /> Ready to Complete
                  </CardTitle>
                  <CardDescription className="text-text-secondary">
                    This job has been reviewed and is ready to be marked as completed.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-text-secondary">
                    Please click the <strong className="text-text-primary">Mark as Completed</strong> button in the header once all reviews and operations are finalized.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Assign Editor Section (only if status is TRANSCRIBED) */}
            {job.status === 'TRANSCRIBED' && (
              <Card className="border-border bg-surface text-text-primary">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-text-primary">
                    <UserCheck className="h-5 w-5 text-accent" /> Assign Editor
                  </CardTitle>
                  <CardDescription className="text-text-secondary">
                    Select an editor to assign to this job for review.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditorsLoading ? (
                    <p className="text-sm text-text-secondary animate-pulse">Loading editors...</p>
                  ) : editors ? (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                      <div className="flex-1">
                        <Select value={selectedEditorId} onValueChange={setSelectedEditorId}>
                          <SelectTrigger className="bg-surface-2 border-border text-text-primary">
                            <SelectValue placeholder="Select an editor" />
                          </SelectTrigger>
                          <SelectContent className="bg-surface border-border text-text-primary">
                            {editors.map((ed) => (
                              <SelectItem key={ed.id} value={ed.id} className="hover:bg-surface-2">
                                {ed.name} (Flat Fee: {formatIDR(ed.rate)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={handleAssignEditor}
                        disabled={!selectedEditorId || assignEditorMutation.isPending}
                        className="bg-accent text-white hover:bg-accent-hover"
                      >
                        {assignEditorMutation.isPending ? 'Assigning...' : 'Assign Editor'}
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-text-secondary">Failed to load editors</p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right side assignment summary panel */}
          <div className="space-y-8">
            <Card className="border-border bg-surface text-text-primary">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-text-primary">
                  <Briefcase className="h-5 w-5 text-accent" /> Team Assignments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Reporter details */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Court Reporter
                  </h4>
                  {job.reporter ? (
                    <div className="rounded-lg border border-border bg-surface-2 p-3">
                      <span className="font-semibold text-sm text-text-primary block">
                        {job.reporter.name}
                      </span>
                      <span className="text-xs text-text-secondary block mt-0.5">
                        {job.reporter.email}
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-text-secondary italic">No reporter assigned</p>
                  )}
                </div>

                {/* Editor details */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Editor
                  </h4>
                  {job.editor ? (
                    <div className="rounded-lg border border-border bg-surface-2 p-3">
                      <span className="font-semibold text-sm text-text-primary block">
                        {job.editor.name}
                      </span>
                      <span className="text-xs text-text-secondary block mt-0.5">
                        {job.editor.email}
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-text-secondary italic">No editor assigned</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
