export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'reporter' | 'editor';
  location: string | null;
  availability: boolean;
  rate: number;
}

export interface Job {
  id: string;
  case_name: string;
  duration: number;
  location_type: 'physical' | 'remote';
  status: 'NEW' | 'ASSIGNED' | 'TRANSCRIBED' | 'REVIEWED' | 'COMPLETED';
  reporter: User | null;
  editor: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  job: Job;
  user: User;
  role_type: 'reporter' | 'editor';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface SuggestReportersResponse {
  suggested: User[];
  others: User[];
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
