export interface OptionItem {
  id: number;
  name: string;
  slug: string;
  is_active?: boolean;
}

export interface ApprovedPlatform extends OptionItem {
  allowed_domains: string[];
  allow_subdomains: boolean;
  icon: string;
}

export interface MetadataChoices {
  faculties: string[];
  academic_years: string[];
  proficiency_levels: string[];
  project_statuses: string[];
  skill_categories: OptionItem[];
  course_categories: OptionItem[];
  experience_types: OptionItem[];
  project_categories: OptionItem[];
  activity_types: OptionItem[];
  achievement_categories: OptionItem[];
  approved_platforms: ApprovedPlatform[];
  limits: {
    bio: number;
    summary: number;
    description: number;
    title: number;
    organization: number;
    location: number;
    max_image_bytes: number;
  };
}

export interface AuthUser {
  id: number;
  email: string;
  is_active: boolean;
  is_staff: boolean;
  date_joined: string;
  full_name: string;
  public_slug: string;
  is_public: boolean;
  faculty: string;
  department: string;
  academic_year: string;
  profile_picture: string | null;
}

export interface StudentProfile {
  id: number;
  email: string;
  full_name: string;
  student_id: string;
  profile_picture: string | null;
  faculty: string;
  department: string;
  academic_year: string;
  graduation_year: number | null;
  professional_title: string;
  bio: string;
  career_interests: string;
  location: string;
  public_slug: string;
  is_public: boolean;
  show_email_publicly: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApprovedSkill {
  id: number;
  name: string;
  category: number;
  category_name: string;
  category_slug: string;
  is_active: boolean;
}

export interface StudentSkill {
  id: number;
  skill: number;
  skill_name: string;
  category_id: number;
  category_name: string;
  proficiency_level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  years_of_experience: string | null;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface SkillRequest {
  id: number;
  student_name: string;
  name: string;
  category: number;
  category_name: string;
  justification: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  admin_note: string;
  reviewed_at: string | null;
  created_at: string;
}

export interface CourseCertification {
  id: number;
  title: string;
  provider: string;
  category: number;
  category_name: string;
  issue_date: string;
  expiration_date: string | null;
  credential_id: string;
  credential_url: string;
  description: string;
  supporting_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface SkillTag {
  id: number;
  name: string;
  category_name: string;
}

export interface TrainingExperience {
  id: number;
  organization: string;
  role: string;
  experience_type: number;
  experience_type_name: string;
  start_date: string;
  end_date: string | null;
  is_ongoing: boolean;
  location: string;
  description: string;
  skills_gained: number[];
  skills_gained_details: SkillTag[];
  supporting_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  summary: string;
  description: string;
  category: number;
  category_name: string;
  technologies: number[];
  technologies_details: SkillTag[];
  start_date: string;
  end_date: string | null;
  status: 'Completed' | 'In Progress' | 'Planned';
  repository_url: string;
  demo_url: string;
  cover_image: string | null;
  role: string;
  is_team_project: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityItem {
  id: number;
  title: string;
  organizer: string;
  activity_type: number;
  activity_type_name: string;
  date: string;
  location: string;
  description: string;
  participation_role: string;
  supporting_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface AchievementItem {
  id: number;
  title: string;
  category: number;
  category_name: string;
  issuing_organization: string;
  date: string;
  description: string;
  result: string;
  supporting_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfessionalLinkItem {
  id: number;
  platform: number;
  platform_name: string;
  platform_icon: string;
  url: string;
  display_label: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardOverview {
  student_name: string;
  public_slug: string;
  is_public: boolean;
  stats: {
    total_skills: number;
    total_courses: number;
    total_projects: number;
    total_experiences: number;
    total_achievements: number;
    total_activities: number;
    total_links: number;
  };
  profile_completion: {
    percentage: number;
    completed_count: number;
    total_count: number;
    criteria: {
      key: string;
      label: string;
      completed: boolean;
      weight: number;
      route: string;
    }[];
    next_steps: {
      label: string;
      route: string;
      weight: number;
    }[];
    disclaimer: string;
  };
  recent_activity: {
    id: number;
    type: string;
    title: string;
    subtitle: string;
    updated_at: string;
    route: string;
  }[];
}

export interface PublicStudentProfile {
  full_name: string;
  profile_picture: string | null;
  professional_title: string;
  faculty: string;
  department: string;
  academic_year: string;
  graduation_year: number | null;
  bio: string;
  career_interests: string;
  location: string;
  public_slug: string;
  is_public: boolean;
  email: string | null;
  skills: StudentSkill[];
  courses: CourseCertification[];
  experiences: TrainingExperience[];
  projects: ProjectItem[];
  activities: ActivityItem[];
  achievements: AchievementItem[];
  professional_links: ProfessionalLinkItem[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AdminOverview {
  total_students: number;
  active_students: number;
  public_profiles: number;
  total_approved_skills: number;
  pending_skill_requests: number;
  total_courses: number;
  total_experiences: number;
  total_projects: number;
  total_activities: number;
  total_achievements: number;
}

export interface AdminStudentAccount {
  id: number;
  email: string;
  is_active: boolean;
  is_staff: boolean;
  date_joined: string;
  full_name: string;
  student_id: string;
  faculty: string;
  department: string;
  academic_year: string;
  public_slug: string;
  is_public: boolean;
}
