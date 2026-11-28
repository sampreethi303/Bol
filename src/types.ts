export type SupportedLanguage = 'te' | 'hi' | 'ta' | 'en';

export type EngineMode = 'auto' | 'gemini' | 'offline';

export interface DoctorSlot {
  id: string;
  day: 'today' | 'tomorrow';
  period: 'morning' | 'evening';
  time: string;
  available: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  localNames: Record<SupportedLanguage, string>;
  specialty: string;
  localSpecialties: Record<SupportedLanguage, string>;
  clinicName: string;
  town: string;
  district: string;
  state: string;
  address: string;
  distanceKm: number;
  feeInr: number;
  languages: SupportedLanguage[];
  experienceYears: number;
  imageUrl: string;
  slots: DoctorSlot[];
}

export interface Appointment {
  id: string;
  tokenNumber: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  clinicName: string;
  town: string;
  address: string;
  day: 'today' | 'tomorrow';
  slotTime: string;
  slotId: string;
  patientName: string;
  language: SupportedLanguage;
  reason: string;
  feeInr: number;
  status: 'confirmed' | 'cancelled';
  reminderEnabled: boolean;
  reminderText: string;
  createdAt: string;
}

export interface ConversationSessionState {
  step:
    | 'idle'
    | 'choosing_doctor'
    | 'choosing_slot'
    | 'awaiting_name'
    | 'awaiting_confirm'
    | 'completed';
  matchedDoctorId?: string;
  selectedDay?: 'today' | 'tomorrow';
  selectedSlotId?: string;
  selectedSlotTime?: string;
  patientName?: string;
  town?: string;
  specialty?: string;
  reason?: string;
}

export interface HistoryItem {
  sender: 'user' | 'bol';
  text: string;
}

export interface ConverseResponse {
  replyText: string;
  speechText: string;
  detectedLanguage: SupportedLanguage;
  engineUsed: 'offline-nlu' | 'gemini';
  aiKeyMissing?: boolean;
  aiError?: string;
  sessionState: ConversationSessionState;
  matchedDoctors: Doctor[];
  createdAppointment?: Appointment;
  cancelledAppointmentId?: string;
  quickReplies: string[];
}

export interface ChatTurn {
  id: string;
  sender: 'user' | 'bol';
  text: string;
  speechText?: string;
  language: SupportedLanguage;
  timestamp: string;
  engineUsed?: 'offline-nlu' | 'gemini';
  matchedDoctors?: Doctor[];
  createdAppointment?: Appointment;
}
