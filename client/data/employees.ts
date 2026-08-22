import { Employee } from "@/types/employee";

export const employees: Employee[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.doe@dayflow.com",
    phone: "+91 9876543210",
    position: "Software Engineer",
    department: "Engineering",
    employeeId: "EMP001",
    joiningDate: "12 January 2024",
    location: "Bangalore",
    status: "PRESENT",
    avatar: "https://i.pravatar.cc/150?img=12",
    about:
      "Software engineer focused on building scalable and reliable web applications.",
    skills: [
      "Java",
      "Spring Boot",
      "React",
      "Next.js",
      "PostgreSQL",
    ],
    certifications: [
      "AWS Certified Cloud Practitioner",
      "Oracle Java Certification",
    ],
  },

  {
    id: "2",
    name: "Jane Smith",
    email: "jane.smith@dayflow.com",
    phone: "+91 9876543211",
    position: "UI/UX Designer",
    department: "Design",
    employeeId: "EMP002",
    joiningDate: "05 March 2023",
    location: "Mumbai",
    status: "LEAVE",
    avatar: "https://i.pravatar.cc/150?img=47",
    about:
      "UI/UX designer passionate about creating simple and intuitive user experiences.",
    skills: [
      "Figma",
      "UI Design",
      "UX Research",
      "Prototyping",
    ],
    certifications: [
      "Google UX Design Certificate",
    ],
  },

  {
    id: "3",
    name: "Alex Johnson",
    email: "alex.johnson@dayflow.com",
    phone: "+91 9876543212",
    position: "Backend Developer",
    department: "Engineering",
    employeeId: "EMP003",
    joiningDate: "20 August 2024",
    location: "Hyderabad",
    status: "ABSENT",
    avatar: "https://i.pravatar.cc/150?img=33",
    about:
      "Backend developer working on APIs, databases and distributed systems.",
    skills: [
      "Node.js",
      "Java",
      "Spring Boot",
      "MongoDB",
      "PostgreSQL",
    ],
    certifications: [
      "MongoDB Developer Certification",
    ],
  },
];  