export interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  phone?: string;
  photo?: string;
  studentProfile?: StudentProfile;
  teacherProfile?: TeacherProfile;
  adminProfile?: AdminProfile;
}

export interface StudentProfile {
  id: string;
  userId: string;
  registerNumber: string;
  departmentId: string;
  year: string;
  section?: string;
  cgpa: number;
  overallPoints: number;
  rank?: number;
  department: Department;
  user?: { name: string; email: string; photo?: string };
  _count?: { achievements: number; studentBadges: number };
}

export interface TeacherProfile {
  id: string;
  userId: string;
  departmentId: string;
  employeeId: string;
  department: Department;
}

export interface AdminProfile {
  id: string;
  userId: string;
  employeeId: string;
}

export interface Department {
  id: string;
  name: string;
  shortName: string;
  code: string;
  _count?: { students: number; teachers: number };
}

export interface Achievement {
  id: string;
  studentId: string;
  categoryId: string;
  title: string;
  description?: string;
  organization: string;
  achievementDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  points: number;
  teacherRemarks?: string;
  verifiedById?: string;
  verifiedAt?: string;
  createdAt: string;
  category: AchievementCategory;
  files: AchievementFile[];
  student?: StudentProfile;
  verifiedBy?: { id: string; name: string };
}

export interface AchievementCategory {
  id: string;
  name: string;
  type: 'ACADEMIC' | 'SPORTS';
  parentId?: string;
  points: number;
  children?: AchievementCategory[];
  _count?: { achievements: number };
}

export interface AchievementFile {
  id: string;
  achievementId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  url?: string;
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description?: string;
  icon: string;
  category: string;
  criteria: any;
  _count?: { studentBadges: number };
}

export interface StudentBadge {
  studentId: string;
  badgeId: string;
  awardedAt: string;
  badge: Badge;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message?: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PointConfig {
  id: string;
  category: string;
  subCategory: string;
  achievementType: string;
  points: number;
  description?: string;
}

export interface CGPAEntry {
  id: string;
  studentId: string;
  cgpa: number;
  semester: number;
  academicYear: string;
  createdAt: string;
}

export interface CGPAUpload {
  id: string;
  uploadedById: string;
  fileName: string;
  totalRows: number;
  successCount: number;
  failureCount: number;
  report: any;
  createdAt: string;
  uploadedBy?: { name: string };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
