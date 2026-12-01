const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

let authToken: string | null =
  typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

interface RequestOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      credentials: 'include' as RequestCredentials,
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  private async requestFormData<T = any>(endpoint: string, formData: FormData): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  private async requestBlob(endpoint: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'GET',
      credentials: 'include',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.blob();
  }

  // Auth
  login = (email: string, password: string) =>
    this.request('/auth/login', { method: 'POST', body: { email, password } });

  register = (data: any) =>
    this.request('/auth/register', { method: 'POST', body: data });

  logout = () => this.request('/auth/logout', { method: 'POST' });

  getMe = () => this.request('/auth/me');

  // Students
  getStudents = (params?: string) => this.request(`/students${params ? `?${params}` : ''}`);

  getStudent = (id: string) => this.request(`/students/${id}`);

  getStudentAchievements = (id: string, params?: string) =>
    this.request(`/students/${id}/achievements${params ? `?${params}` : ''}`);

  getStudentBadges = (id: string) => this.request(`/students/${id}/badges`);

  // Achievements
  getAchievements = (params?: string) => this.request(`/achievements${params ? `?${params}` : ''}`);

  getAchievement = (id: string) => this.request(`/achievements/${id}`);

  getCategories = () => this.request('/achievements/categories');

  createAchievement = (formData: FormData) =>
    this.requestFormData('/achievements', formData);

  updateAchievement = (id: string, data: any) =>
    this.request(`/achievements/${id}`, { method: 'PUT', body: data });

  deleteAchievement = (id: string) =>
    this.request(`/achievements/${id}`, { method: 'DELETE' });

  addAchievementFiles = (id: string, formData: FormData) =>
    this.requestFormData(`/achievements/${id}/files`, formData);

  removeAchievementFile = (achievementId: string, fileId: string) =>
    this.request(`/achievements/${achievementId}/files/${fileId}`, { method: 'DELETE' });

  // Teacher
  getPendingVerifications = (params?: string) =>
    this.request(`/teacher/pending${params ? `?${params}` : ''}`);

  verifyAchievement = (id: string, status: string, remarks?: string) =>
    this.request(`/teacher/verify/${id}`, { method: 'POST', body: { status, remarks } });

  uploadCGPA = (formData: FormData) =>
    this.requestFormData('/teacher/cgpa/upload', formData);

  downloadCGPATemplate = async () => {
    const response = await fetch(`${this.baseUrl}/teacher/cgpa/template`, {
      credentials: 'include',
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Download failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return response.blob();
  };

  getCGPAHistory = (params?: string) =>
    this.request(`/teacher/cgpa/history${params ? `?${params}` : ''}`);

  getCGPAResults = (uploadId: string) =>
    this.request(`/teacher/cgpa/results/${uploadId}`);

  downloadAssignedStudentsReport = () =>
    this.requestBlob('/teacher/students/report');

  // Analytics
  getAnalyticsOverview = () => this.request('/analytics/overview');

  getTopStudents = (params?: string) => this.request(`/analytics/top-students${params ? `?${params}` : ''}`);

  getByDepartment = () => this.request('/analytics/by-department');

  getByYear = () => this.request('/analytics/by-year');

  getByCategory = () => this.request('/analytics/by-category');

  getDistribution = () => this.request('/analytics/distribution');

  getStats = () => this.request('/analytics/stats');

  // Leaderboard
  getLeaderboard = (params?: string) => this.request(`/leaderboard${params ? `?${params}` : ''}`);

  getTop3 = (params?: string) => this.request(`/leaderboard/top3${params ? `?${params}` : ''}`);

  // Badges
  getBadges = () => this.request('/badges');

  getBadge = (id: string) => this.request(`/badges/${id}`);

  // Notifications
  getNotifications = (params?: string) => this.request(`/notifications${params ? `?${params}` : ''}`);

  markNotificationRead = (id: string) => this.request(`/notifications/${id}/read`, { method: 'PUT' });

  markAllNotificationsRead = () => this.request('/notifications/read-all', { method: 'PUT' });

  // Search
  search = (q: string) => this.request(`/search?q=${encodeURIComponent(q)}`);

  // Admin
  getUsers = (params?: string) => this.request(`/admin/users${params ? `?${params}` : ''}`);

  updateUser = (id: string, data: any) =>
    this.request(`/admin/users/${id}`, { method: 'PUT', body: data });

  deleteUser = (id: string) => this.request(`/admin/users/${id}`, { method: 'DELETE' });

  assignStudents = (teacherId: string, studentIds: string[]) =>
    this.request(`/admin/teachers/${teacherId}/students`, {
      method: 'PUT',
      body: { studentIds },
    });

  assignStudentsByRange = (teacherId: string, startRegisterNumber: string, endRegisterNumber: string) =>
    this.request(`/admin/teachers/${teacherId}/students/range`, {
      method: 'PUT',
      body: { startRegisterNumber, endRegisterNumber },
    });

  getDepartments = () => this.request('/departments');

  createDepartment = (data: any) =>
    this.request('/admin/departments', { method: 'POST', body: data });

  updateDepartment = (id: string, data: any) =>
    this.request(`/admin/departments/${id}`, { method: 'PUT', body: data });

  deleteDepartment = (id: string) =>
    this.request(`/admin/departments/${id}`, { method: 'DELETE' });

  getPointConfig = () => this.request('/admin/points');

  createPointConfig = (data: any) =>
    this.request('/admin/points', { method: 'POST', body: data });

  updatePointConfig = (id: string, data: any) =>
    this.request(`/admin/points/${id}`, { method: 'PUT', body: data });

  deletePointConfig = (id: string) =>
    this.request(`/admin/points/${id}`, { method: 'DELETE' });

  createAchievementCategory = (data: any) =>
    this.request('/achievements/categories', { method: 'POST', body: data });

  updateAchievementCategory = (id: string, data: any) =>
    this.request(`/achievements/categories/${id}`, { method: 'PUT', body: data });

  deleteAchievementCategory = (id: string) =>
    this.request(`/achievements/categories/${id}`, { method: 'DELETE' });

  requestAdmin = (data: any) =>
    this.request('/auth/admin-request', { method: 'POST', body: data });

  getAdminRequests = (params?: string) =>
    this.request(`/admin/admin-requests${params ? `?${params}` : ''}`);

  approveAdminRequest = (id: string) =>
    this.request(`/admin/admin-requests/${id}/approve`, { method: 'PUT' });

  rejectAdminRequest = (id: string, reason?: string) =>
    this.request(`/admin/admin-requests/${id}/reject`, { method: 'PUT', body: { reason } });
}

export const api = new ApiClient(API_BASE);
