import api from './api';

// ─── Categories ───────────────────────────────────────────────────────────────

export const adminGetCategories = async () => {
  const response = await api.get('/admin/categories');
  return response.data;
};

export const adminCreateCategory = async (data: any) => {
  const response = await api.post('/admin/categories', data);
  return response.data;
};

export const adminUpdateCategory = async (id: string, data: any) => {
  const response = await api.patch(`/admin/categories/${id}`, data);
  return response.data;
};

export const adminDeleteCategory = async (id: string) => {
  const response = await api.delete(`/admin/categories/${id}`);
  return response.data;
};

// ─── Courses ──────────────────────────────────────────────────────────────────

export const adminCreateCourse = async (data: any) => {
  const response = await api.post('/admin/courses', data);
  return response.data;
};

export const adminGetCourses = async () => {
  const response = await api.get('/admin/courses');
  return response.data;
};

export const adminUpdateCourse = async (id: string, data: any) => {
  const response = await api.patch(`/admin/courses/${id}`, data);
  return response.data;
};

export const adminDeleteCourse = async (id: string) => {
  const response = await api.delete(`/admin/courses/${id}`);
  return response.data;
};

// ─── Lessons ──────────────────────────────────────────────────────────────────

export const adminCreateLesson = async (data: any) => {
  const response = await api.post('/admin/lessons', data);
  return response.data;
};

export const adminGetLessons = async (courseId?: string) => {
  const response = await api.get('/admin/lessons', { params: { courseId } });
  return response.data;
};

export const adminUpdateLesson = async (id: string, data: any) => {
  const response = await api.patch(`/admin/lessons/${id}`, data);
  return response.data;
};

export const adminDeleteLesson = async (id: string) => {
  const response = await api.delete(`/admin/lessons/${id}`);
  return response.data;
};

export const adminGetQuiz = async (lessonId: string) => {
  const response = await api.get(`/admin/lessons/${lessonId}/quiz`);
  return response.data;
};

export const adminUpsertQuiz = async (lessonId: string, data: { questions: any[]; passingScore?: number }) => {
  const response = await api.put(`/admin/lessons/${lessonId}/quiz`, data);
  return response.data;
};

// ─── Health ───────────────────────────────────────────────────────────────────

export const adminCreateHealthCategory = async (data: any) => {
  const response = await api.post('/admin/health-categories', data);
  return response.data;
};

export const adminGetHealthCategories = async () => {
  const response = await api.get('/admin/health-categories');
  return response.data;
};

export const adminUpdateHealthCategory = async (id: string, data: any) => {
  const response = await api.patch(`/admin/health-categories/${id}`, data);
  return response.data;
};

export const adminDeleteHealthCategory = async (id: string) => {
  const response = await api.delete(`/admin/health-categories/${id}`);
  return response.data;
};

export const adminCreateHealthArticle = async (data: any) => {
  const response = await api.post('/admin/health-articles', data);
  return response.data;
};

export const adminGetHealthArticles = async () => {
  const response = await api.get('/admin/health-articles');
  return response.data;
};

export const adminUpdateHealthArticle = async (id: string, data: any) => {
  const response = await api.patch(`/admin/health-articles/${id}`, data);
  return response.data;
};

export const adminDeleteHealthArticle = async (id: string) => {
  const response = await api.delete(`/admin/health-articles/${id}`);
  return response.data;
};

// ─── Schemes ──────────────────────────────────────────────────────────────────

export const adminCreateScheme = async (data: any) => {
  const response = await api.post('/admin/schemes', data);
  return response.data;
};

export const adminGetSchemes = async () => {
  const response = await api.get('/admin/schemes');
  return response.data;
};

export const adminUpdateScheme = async (id: string, data: any) => {
  const response = await api.patch(`/admin/schemes/${id}`, data);
  return response.data;
};

export const adminDeleteScheme = async (id: string) => {
  const response = await api.delete(`/admin/schemes/${id}`);
  return response.data;
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const adminListUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const adminUpdateUserRole = async (id: string, role: string) => {
  const response = await api.patch(`/admin/users/${id}/role`, { role });
  return response.data;
};

// ─── Seller Approvals ────────────────────────────────────────────────────────

export const adminGetPendingSellers = async () => {
  const response = await api.get('/admin/seller-applications');
  return response.data;
};

export const adminApproveSeller = async (id: string) => {
  const response = await api.patch(`/admin/seller-applications/${id}/approve`);
  return response.data;
};

export const adminRejectSeller = async (id: string) => {
  const response = await api.patch(`/admin/seller-applications/${id}/reject`);
  return response.data;
};
