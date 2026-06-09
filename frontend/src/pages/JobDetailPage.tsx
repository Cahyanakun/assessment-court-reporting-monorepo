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
import { Clock, MapPin, UserCheck, Users, Briefcase } from 'lucide-react';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedEditorId, setSelectedEditorId] = useState<string>('');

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{job.case_name}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-muted-foreground mt-2 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {job.duration} mins
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />{' '}
              <span className="capitalize">{job.location_type} location</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {nextStatus && (
            <Button
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {updateStatusMutation.isPending ? 'Updating...' : statusButtonLabel}
            </Button>
          )}

          {job.status === 'COMPLETED' && (
            <Button
              onClick={() => navigate(`/jobs/${job.id}/payment`)}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              View Payment
            </Button>
          )}

          <Button variant="outline" onClick={() => navigate('/')}>
            Back
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left/Middle side detailed panels */}
        <div className="lg:col-span-2 space-y-8">
          {/* Assign Reporter Section (only if status is NEW) */}
          {job.status === 'NEW' && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-500" /> Assign Reporter
                </CardTitle>
                <CardDescription>
                  Select a court reporter to assign to this job. Suggested reporters are recommended based on availability and location.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {isSuggestionsLoading ? (
                  <p className="text-sm text-muted-foreground animate-pulse">Loading suggestions...</p>
                ) : suggestions ? (
                  <div className="space-y-6">
                    {/* Suggested list */}
                    <div>
                      <h3 className="text-sm font-semibold mb-3 text-emerald-600 flex items-center gap-1.5">
                        <UserCheck className="h-4 w-4" /> Suggested Reporters
                      </h3>
                      {suggestions.suggested.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                          {suggestions.suggested.map((rep) => (
                            <div
                              key={rep.id}
                              onClick={() => !assignReporterMutation.isPending && assignReporterMutation.mutate(rep.id)}
                              className="group cursor-pointer rounded-lg border-2 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500 p-4 transition-all duration-200"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm group-hover:text-emerald-600">{rep.name}</span>
                                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/25">
                                  Available
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {rep.location || 'No location set'}
                              </p>
                              <p className="text-xs font-medium text-emerald-600/90 mt-1">
                                Rate: ${rep.rate}/hr
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">No ideal suggestions found.</p>
                      )}
                    </div>

                    {/* Others list */}
                    <div>
                      <h3 className="text-sm font-semibold mb-3 text-slate-500">Other Reporters</h3>
                      {suggestions.others.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                          {suggestions.others.map((rep) => (
                            <div
                              key={rep.id}
                              onClick={() => !assignReporterMutation.isPending && assignReporterMutation.mutate(rep.id)}
                              className="group cursor-pointer rounded-lg border border-border hover:bg-slate-50 hover:border-slate-400 dark:hover:bg-slate-900 dark:hover:border-slate-700 p-4 transition-all duration-200"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm group-hover:text-indigo-600">{rep.name}</span>
                                <Badge
                                  variant="outline"
                                  className={
                                    rep.availability
                                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                                      : 'bg-rose-500/10 text-rose-500 border-rose-500/25'
                                  }
                                >
                                  {rep.availability ? 'Available' : 'Unavailable'}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {rep.location || 'No location set'}
                              </p>
                              <p className="text-xs font-medium text-slate-600 mt-1">
                                Rate: ${rep.rate}/hr
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">No other reporters found.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Failed to load reporter suggestions</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Assign Editor Section (only if status is TRANSCRIBED) */}
          {job.status === 'TRANSCRIBED' && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-indigo-500" /> Assign Editor
                </CardTitle>
                <CardDescription>
                  Select an editor to assign to this job for review.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditorsLoading ? (
                  <p className="text-sm text-muted-foreground animate-pulse">Loading editors...</p>
                ) : editors ? (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                    <div className="flex-1">
                      <Select value={selectedEditorId} onValueChange={setSelectedEditorId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an editor" />
                        </SelectTrigger>
                        <SelectContent>
                          {editors.map((ed) => (
                            <SelectItem key={ed.id} value={ed.id}>
                              {ed.name} (Rate: ${ed.rate}/hr)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={handleAssignEditor}
                      disabled={!selectedEditorId || assignEditorMutation.isPending}
                      className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      {assignEditorMutation.isPending ? 'Assigning...' : 'Assign Editor'}
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Failed to load editors</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right side assignment summary panel */}
        <div className="space-y-8">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-500" /> Team Assignments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Reporter details */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Court Reporter
                </h4>
                {job.reporter ? (
                  <div className="rounded-lg border border-border p-3">
                    <span className="font-semibold text-sm text-foreground block">
                      {job.reporter.name}
                    </span>
                    <span className="text-xs text-muted-foreground block mt-0.5">
                      {job.reporter.email}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No reporter assigned</p>
                )}
              </div>

              {/* Editor details */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Editor
                </h4>
                {job.editor ? (
                  <div className="rounded-lg border border-border p-3">
                    <span className="font-semibold text-sm text-foreground block">
                      {job.editor.name}
                    </span>
                    <span className="text-xs text-muted-foreground block mt-0.5">
                      {job.editor.email}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No editor assigned</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
