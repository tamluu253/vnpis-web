export interface Employee {
  id: string;
  stt?: number;
  name: string;
  role: string;
  isManager?: boolean;
  cmnd?: string;
  phone: string;
  status: string;
  baseSalary: number;
  allowances?: {
    house?: number;
    lunch?: number;
    phone?: number;
    fuel?: number;
    seniority?: number;
  };
  taxableIncome?: number;
  personalTax?: number;
  netPay: number;
}

export interface TaskItem {
  id: string;
  title: string;
  desc: string;
  status: 'done' | 'pending';
  photo: string | null;
  time: string;
}

export interface LeaveItem {
  id: string;
  employeeName: string;
  type: string;
  dateRange: string;
  reason: string;
  status: 'approved' | 'pending';
  submittedAt: string;
}

export interface ChatMsg {
  sender: string;
  text: string;
  isMe: boolean;
  time: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  content: string;
}

export interface CompanyData {
  id: string;
  name: string;
  tagline: string;
  logo: string;
  office: string;
  wifiSsid: string;
  gpsCoords: string;
  primaryColor: string;
  hotline: string;
  email: string;
  website: string;
  chatChannel: string;
  payrollFileSource?: string;
  employees: Employee[];
  tasks: TaskItem[];
  leaves: LeaveItem[];
  chatMessages: ChatMsg[];
  announcements: NewsItem[];
}

export interface HrmAdminSession {
  username: string;
  name: string;
  role: 'ADMIN';
  exp: number;
}
