import api from './axios';

export interface Payment {
  id: string;
  job: {
    id: string;
    case_name: string;
    duration: number;
    location_type: string;
    status: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  role_type: 'reporter' | 'editor';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface PaymentCalculation {
  job: {
    id: string;
    case_name: string;
    duration: number;
  };
  reporter: {
    name: string;
    amount: number;
  };
  editor: {
    name: string;
    amount: number;
  };
  total: number;
}

export async function getPaymentByJob(jobId: string): Promise<Payment[]> {
  const response = await api.get(`/payments/job/${jobId}`);
  return response.data;
}

export async function calculatePayment(jobId: string): Promise<PaymentCalculation> {
  const response = await api.post(`/payments/job/${jobId}/calculate`);
  return response.data;
}

export async function updatePaymentStatus(paymentId: string, status: string): Promise<Payment> {
  const response = await api.patch(`/payments/${paymentId}/status`, { status });
  return response.data;
}
