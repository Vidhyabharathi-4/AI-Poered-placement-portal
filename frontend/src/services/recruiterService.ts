import api from './api';

export interface Recruiter {
  id: number;
  company_name: string;
  recruiter_name: string;
  email: string | null;
  phone: string | null;
  job_role: string | null;
  package_ctc: number | null;
  location: string | null;
  drive_date: string | null;
  eligibility: string | null;
  status: string | null; // "Upcoming", "In Progress", "Completed"
  created_at: string;
  updated_at: string;
}

export const getRecruiters = async () => {
  const response = await api.get<Recruiter[]>('/recruiters');
  return response.data;
};

export const createRecruiter = async (data: Partial<Recruiter>) => {
  const response = await api.post<Recruiter>('/recruiters', data);
  return response.data;
};

export const updateRecruiter = async (id: number, data: Partial<Recruiter>) => {
  const response = await api.put<Recruiter>(`/recruiters/${id}`, data);
  return response.data;
};

export const deleteRecruiter = async (id: number) => {
  await api.delete(`/recruiters/${id}`);
};
