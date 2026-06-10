import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPaymentByJob, calculatePayment, updatePaymentStatus } from 'src/api/payments';
import type { PaymentCalculation } from 'src/api/payments';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'src/components/ui/card';
import { Badge } from 'src/components/ui/badge';
import { Button } from 'src/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'src/components/ui/table';
import { ArrowLeft, Calculator, CheckCircle2, XCircle } from 'lucide-react';

export default function PaymentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [calcResult, setCalcResult] = useState<PaymentCalculation | null>(null);

  if (!id) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-medium text-destructive">Invalid Job ID</p>
      </div>
    );
  }

  // Fetch payments query
  const {
    data: payments,
    isLoading: isPaymentsLoading,
    error: paymentsError,
  } = useQuery({
    queryKey: ['payments', id],
    queryFn: () => getPaymentByJob(id),
  });

  // Calculate payment mutation
  const calculateMutation = useMutation({
    mutationFn: () => calculatePayment(id),
    onSuccess: (data) => {
      setCalcResult(data);
      queryClient.invalidateQueries({ queryKey: ['payments', id] });
    },
  });

  // Update payment status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ paymentId, status }: { paymentId: string; status: string }) =>
      updatePaymentStatus(paymentId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', id] });
    },
  });

  const formatIDR = (value: number | string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Number(value));
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-success/10 text-success border-success/25';
      case 'rejected':
        return 'bg-danger/10 text-danger border-danger/25';
      case 'pending':
      default:
        return 'bg-warning/10 text-warning border-warning/25';
    }
  };

  if (isPaymentsLoading) {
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
          <span className="text-muted-foreground text-sm font-medium">Loading payment records...</span>
        </div>
      </div>
    );
  }

  if (paymentsError) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive-foreground">
        <p className="font-semibold">Failed to load payment details</p>
        <p className="text-sm mt-1">{paymentsError.message}</p>
        <Button onClick={() => navigate(`/jobs/${id}`)} className="mt-4">
          Back to Job Details
        </Button>
      </div>
    );
  }

  // Derive job info if available
  const jobInfo = payments && payments.length > 0 ? payments[0].job : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 border-border">
        <div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/jobs/${id}`)}
              className="h-8 w-8 text-text-secondary hover:text-text-primary border-border bg-surface hover:bg-surface-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary">Payments</h1>
          </div>
          {jobInfo && (
            <p className="text-text-secondary mt-2 text-sm">
              Case: <span className="font-semibold text-text-primary">{jobInfo.case_name}</span> • Duration:{' '}
              <span className="font-semibold text-text-primary">{jobInfo.duration} mins</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => calculateMutation.mutate()}
            disabled={calculateMutation.isPending}
            className="bg-accent text-white hover:bg-accent-hover flex items-center gap-2"
          >
            <Calculator className="h-4 w-4" />
            {calculateMutation.isPending ? 'Calculating...' : 'Calculate Payment'}
          </Button>
          <Button
            variant="outline"
            className="border-border text-text-primary bg-surface hover:bg-surface-2"
            onClick={() => navigate(`/jobs/${id}`)}
          >
            Back
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Payments Table Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border bg-surface text-text-primary">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-text-primary">Payment Records</CardTitle>
              <CardDescription className="text-text-secondary">
                Review and update payout status for assigned reporters and editors.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {payments && payments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-text-secondary">User</TableHead>
                      <TableHead className="text-text-secondary">Role</TableHead>
                      <TableHead className="text-text-secondary">Amount</TableHead>
                      <TableHead className="text-text-secondary">Status</TableHead>
                      <TableHead className="text-right text-text-secondary">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p) => (
                      <TableRow key={p.id} className="border-border hover:bg-surface-2/30">
                        <TableCell>
                          <div>
                            <span className="font-medium text-sm text-text-primary block">
                              {p.user.name}
                            </span>
                            <span className="text-xs text-text-secondary block">{p.user.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              p.role_type === 'reporter'
                                ? 'bg-success/10 text-success border-success/25 capitalize'
                                : 'bg-warning/10 text-warning border-warning/25 capitalize'
                            }
                          >
                            {p.role_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium text-text-primary">{formatIDR(p.amount)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusBadgeClass(p.status)}>
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={p.status === 'approved' || updateStatusMutation.isPending}
                              onClick={() =>
                                updateStatusMutation.mutate({ paymentId: p.id, status: 'approved' })
                              }
                              className="h-8 w-8 text-success hover:text-success/90 hover:bg-success/10"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={p.status === 'rejected' || updateStatusMutation.isPending}
                              onClick={() =>
                                updateStatusMutation.mutate({ paymentId: p.id, status: 'rejected' })
                              }
                              className="h-8 w-8 text-danger hover:text-danger/90 hover:bg-danger/10"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-8 text-center text-text-secondary text-sm italic">
                  No payment records found. Click "Calculate Payment" to generate payout records.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Calculation Result Summary Panel */}
        <div>
          {calcResult ? (
            <Card className="border-border bg-surface text-text-primary">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-text-primary">Calculation Result</CardTitle>
                <CardDescription className="text-text-secondary">Generated invoice summary details.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Reporter breakdown */}
                {calcResult.reporter && (
                  <div className="flex justify-between border-b border-border pb-3 text-sm">
                    <div>
                      <span className="font-medium text-text-primary block">
                        {calcResult.reporter.name}
                      </span>
                      <span className="text-xs text-text-secondary block mt-0.5">Court Reporter</span>
                    </div>
                    <span className="font-semibold text-text-primary">{formatIDR(calcResult.reporter.amount)}</span>
                  </div>
                )}

                {/* Editor breakdown */}
                {calcResult.editor && (
                  <div className="flex justify-between border-b border-border pb-3 text-sm">
                    <div>
                      <span className="font-medium text-text-primary block">{calcResult.editor.name}</span>
                      <span className="text-xs text-text-secondary block mt-0.5">Editor</span>
                    </div>
                    <span className="font-semibold text-text-primary">{formatIDR(calcResult.editor.amount)}</span>
                  </div>
                )}

                {/* Total */}
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-sm text-text-primary">Total Payout</span>
                  <span className="font-extrabold text-xl text-accent">
                    {formatIDR(calcResult.total)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border border-dashed bg-surface/50 text-text-secondary">
              <CardContent className="py-12 text-center text-text-secondary text-sm">
                No calculation has been performed yet. Click the button above to run calculations.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
