
export interface Patient {
  id: number;
  name: string;
  age: number;
  gender: '남성' | '여성';
  photoUrl: string;
  condition: string;
  bloodType: string;
  allergies: string[];
  medications: string[];
  notes: string;
  schedule: ScheduleItem[];
  contacts: EmergencyContact[];
}

export interface ScheduleItem {
  id: number;
  date: string;
  time: string;
  title: string;
  description: string;
  type: 'appointment' | 'medication' | 'other';
  completed: boolean;
}

export interface EmergencyContact {
  id: number;
  name: string;
  relation: string;
  phone: string;
}

export type View = 'DASHBOARD' | 'PATIENT_INFO' | 'SHARE' | 'SCHEDULE_MANAGER' | 'SMART_RECORD';