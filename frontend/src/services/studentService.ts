import api from './api';
import type { Student, ImportResult } from '../types';

export const getStudents = async (skip = 0, limit = 100, search?: string) => {
  const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
  if (search) params.append('search', search);
  const response = await api.get<Student[]>(`/students?${params.toString()}`);
  return response.data;
};

export const getStudent = async (id: number) => {
  const response = await api.get<Student>(`/students/${id}`);
  return response.data;
};

export const createStudent = async (data: Partial<Student>) => {
  const response = await api.post<Student>('/students', data);
  return response.data;
};

export const updateStudent = async (id: number, data: Partial<Student>) => {
  const response = await api.put<Student>(`/students/${id}`, data);
  return response.data;
};

export const deleteStudent = async (id: number) => {
  await api.delete(`/students/${id}`);
};

export const importExcel = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post<ImportResult>('/students/import-excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const downloadExcelTemplate = () => {
  // Simple client-side generation for the template
  const headers = [
    'registration_number', 'name', 'email', 'phone', 'department', 'gender', 'accommodation',
    'sslc_percentage', 'hsc_percentage', 'ug_percentage', 'pg_percentage', 'github_id',
    'linkedin_id', 'portfolio_link', 'photo_link', 'resume_link', 'self_intro_video_link',
    'year_of_study', 'graduation_year', 'cgpa', 'skills', 'projects', 'achievements'
  ];
  
  const csvContent = "data:text/csv;charset=utf-8," + headers.join(",");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "student_import_template.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
