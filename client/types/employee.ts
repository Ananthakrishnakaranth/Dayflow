export type EmployeeStatus = "PRESENT" | "LEAVE" | "ABSENT";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  employeeId: string;
  joiningDate: string;
  location: string;
  status: EmployeeStatus;
  avatar: string;
  about: string;
  skills: string[];
  certifications: string[];
}