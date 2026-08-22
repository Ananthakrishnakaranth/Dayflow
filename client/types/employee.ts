export type TodayStatus = "PRESENT" | "HALF_DAY" | "ON_LEAVE" | "ABSENT";

export interface EmployeeCardData {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePictureUrl: string | null;
  department: string | null;
  todayStatus: TodayStatus;
}

export interface SkillItem {
  id: string;
  name: string;
}

export interface CertificationItem {
  id: string;
  name: string;
}

export interface EmployeeDetail {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePictureUrl: string | null;
  department: string | null;
  designation: string | null;
  officeLocation: string | null;
  managerName: string | null;
  companyName: string;
  dateOfJoining: string | null;
  about: string | null;
  whatILoveAboutJob: string | null;
  interestsAndHobbies: string | null;
  skills: SkillItem[];
  certifications: CertificationItem[];
  // Present only when viewer is self or admin
  phone?: string | null;
  dateOfBirth?: string | null;
  residingAddress?: string | null;
  nationality?: string | null;
  personalEmail?: string | null;
  gender?: string | null;
  maritalStatus?: string | null;
  bankAccountNumber?: string | null;
  bankName?: string | null;
  ifscCode?: string | null;
  panNumber?: string | null;
  uanNumber?: string | null;
}
