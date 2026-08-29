import api from './api';

export interface PlacementTeamMember {
  id: number;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  department: string | null;
  created_at: string;
  updated_at: string;
}

export const getTeamMembers = async () => {
  const response = await api.get<PlacementTeamMember[]>('/placement-team');
  return response.data;
};

export const createTeamMember = async (data: Partial<PlacementTeamMember>) => {
  const response = await api.post<PlacementTeamMember>('/placement-team', data);
  return response.data;
};

export const updateTeamMember = async (id: number, data: Partial<PlacementTeamMember>) => {
  const response = await api.put<PlacementTeamMember>(`/placement-team/${id}`, data);
  return response.data;
};

export const deleteTeamMember = async (id: number) => {
  await api.delete(`/placement-team/${id}`);
};
