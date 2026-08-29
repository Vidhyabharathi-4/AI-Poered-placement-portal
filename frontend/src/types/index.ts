export interface Student {
  id: number;
  registration_number: string;
  name: string;
  email: string;
  phone: string | null;
  department: string;
  gender: string | null;
  accommodation: string | null;
  sslc_percentage: number | null;
  hsc_percentage: number | null;
  ug_percentage: number | null;
  pg_percentage: number | null;
  github_id: string | null;
  linkedin_id: string | null;
  portfolio_link: string | null;
  photo_link: string | null;
  resume_link: string | null;
  self_intro_video_link: string | null;
  year_of_study: number | null;
  graduation_year: number | null;
  cgpa: number | null;
  skills: string | null;
  projects: string | null;
  achievements: string | null;
  is_placed: boolean;
  placed_company: string | null;
  placed_ctc: number | null;
  created_at: string;
  updated_at: string;
}

export interface ImportResult {
  message: string;
  total_rows: number;
  imported: number;
  skipped: number;
  errors: { row: number; error: string }[];
}
