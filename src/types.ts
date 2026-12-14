export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  code: string; // รหัส
  firstName: string;
  lastName: string;
  position: string; // ตำแหน่ง (เช่น อสม., พยาบาล, ผู้นำชุมชน, CG)
  village: string; // หมู่บ้าน
  username: string;
  password?: string;
  profileImage?: string;
  role: UserRole;
}

export interface PatientCase {
  id: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  houseNumber: string;
  village: string;
  initialSymptoms: string;
  diagnosis: string;
  homeReturnDate: string; // YYYY-MM-DD
  medicalHistory: string;
  familyDetails: string;
  livingSituation: string;
  environment: string;
  assignedUserId: string;
  assignedUserName: string;
  createdAt: string;
}

export interface VitalSignRecord {
  id: string;
  caseId: string;
  caseName: string;
  userId: string;
  weekLabel: string;
  recordedDate: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  temperature: number;
  spo2: number;
  notes: string;
}

export interface ExamQuestion {
  id: number;
  module: 1 | 2 | 3;
  moduleName: string;
  question: string;
  options: string[];
  correctAnswer: number;
  rationale: string;
}

export interface ExamResult {
  id: string;
  userId: string;
  userCode: string;
  userName: string;
  village: string;
  module: 1 | 2 | 3;
  moduleName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timestamp: string;
  durationSeconds: number;
  answers: Record<number, number>;
}

export interface WhoqolDomainScores {
  physical: number;
  psychological: number;
  social: number;
  environment: number;
  total: number;
  level: 'ดี' | 'ปานกลาง' | 'ควรดูแลเพิ่มเติม';
}

export interface WhoqolSubmission {
  id: string;
  userId: string;
  userName: string;
  caseId?: string;
  caseName?: string;
  assessmentDate: string; // YYYY-MM-DD
  assessmentPeriod: string;
  homeDurationText?: string;
  observations?: string;
  village: string;
  province: string;
  amphoe: string;
  tambon: string;
  gender: string;
  age: number;
  education: string;
  occupation: string;
  income: number;
  hasSavings: boolean;
  familyMembers: number;
  scores: Record<number, number>; // 1-26 questions
  totalScore: number;
  domainScores: WhoqolDomainScores;
  timestamp: string;
}

export interface PpsRecord {
  id: string;
  userId: string;
  caseId?: string;
  patientName: string;
  village: string;
  ppsPercentage: number; // 0 - 100
  assessmentDate: string; // YYYY-MM-DD
  month: string;
  notes: string;
  observations?: string;
}

export interface DbConfig {
  sheetUrl: string;
  driveFolderUrl: string;
  appsScriptUrl: string;
  isTestConnected: boolean;
  lastTestedTime?: string;
  dbFileName: string;
  lastBackupFileName?: string;
  lastBackupTime?: string;
}
