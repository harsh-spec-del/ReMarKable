export interface StudentPerformanceData {
  id: string;
  registerNumber: string;
  name: string;
  email: string;
  phone: string | null;
  departmentName: string;
  departmentShortName: string;
  year: string;
  section: string | null;
  cgpa: number;
  overallPoints: number;
  academicPoints: number;
  sportsPoints: number;
  rank: number | null;
  achievements: Array<{
    id: string;
    title: string;
    points: number;
    categoryName: string;
    categoryType: string;
    status: string;
    achievementDate: Date;
  }>;
  badges: Array<{
    id: string;
    name: string;
    icon: string;
    category: string;
  }>;
}

export interface TeacherReportData {
  teacherName: string;
  teacherEmail: string;
  departmentName: string;
  departmentShortName: string;
  students: StudentPerformanceData[];
  generatedAt: Date;
}

export interface PerformanceMetrics {
  totalStudents: number;
  averageCgpa: number;
  averagePoints: number;
  totalAchievements: number;
  approvedAchievements: number;
  pendingAchievements: number;
  rejectedAchievements: number;
  totalBadges: number;
  avgAchievementsPerStudent: number;
  approvalRate: string;
}

export interface PerformanceDistribution {
  excellent: number;    // CGPA >= 8.5
  good: number;         // CGPA >= 7.0
  average: number;      // CGPA >= 5.5
  needsAttention: number; // CGPA < 5.5
}