import { api } from './api';
import {
  AchievementItem,
  ActivityItem,
  AdminOverview,
  AdminStudentAccount,
  ApprovedPlatform,
  ApprovedSkill,
  CourseCertification,
  DashboardOverview,
  OptionItem,
  PaginatedResponse,
  ProfessionalLinkItem,
  ProjectItem,
  PublicStudentProfile,
  SkillRequest,
  StudentProfile,
  StudentSkill,
  TrainingExperience,
} from '../types';

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

function cleanParams(params?: QueryParams): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined;
  const cleaned: Record<string, string | number | boolean> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      cleaned[k] = v;
    }
  });
  return cleaned;
}

export const studentService = {
  async getDashboardOverview(): Promise<DashboardOverview> {
    const { data } = await api.get<DashboardOverview>('/dashboard/overview/');
    return data;
  },

  async getMyProfile(): Promise<StudentProfile> {
    const { data } = await api.get<StudentProfile>('/students/me/');
    return data;
  },

  async updateMyProfile(payload: FormData | Partial<StudentProfile>): Promise<StudentProfile> {
    const { data } = await api.patch<StudentProfile>('/students/me/', payload);
    return data;
  },

  async getMyProfilePreview(): Promise<PublicStudentProfile> {
    const { data } = await api.get<PublicStudentProfile>('/students/me/preview/');
    return data;
  },

  async getPublicProfile(slug: string): Promise<PublicStudentProfile> {
    const { data } = await api.get<PublicStudentProfile>(`/public/students/${slug}/`);
    return data;
  },
};

export const skillsService = {
  async listApprovedSkills(params?: QueryParams): Promise<ApprovedSkill[]> {
    const { data } = await api.get<ApprovedSkill[]>('/skills/', { params: cleanParams(params) });
    return data;
  },

  async listMySkills(params?: QueryParams): Promise<PaginatedResponse<StudentSkill>> {
    const { data } = await api.get<PaginatedResponse<StudentSkill>>('/students/me/skills/', {
      params: cleanParams(params),
    });
    return data;
  },

  async createMySkill(payload: {
    skill: number;
    proficiency_level: string;
    years_of_experience?: string | null;
    description?: string;
  }): Promise<StudentSkill> {
    const { data } = await api.post<StudentSkill>('/students/me/skills/', payload);
    return data;
  },

  async updateMySkill(
    id: number,
    payload: Partial<{
      skill: number;
      proficiency_level: string;
      years_of_experience: string | null;
      description: string;
    }>,
  ): Promise<StudentSkill> {
    const { data } = await api.patch<StudentSkill>(`/students/me/skills/${id}/`, payload);
    return data;
  },

  async deleteMySkill(id: number): Promise<void> {
    await api.delete(`/students/me/skills/${id}/`);
  },

  async listMySkillRequests(): Promise<PaginatedResponse<SkillRequest>> {
    const { data } = await api.get<PaginatedResponse<SkillRequest>>('/students/me/skill-requests/');
    return data;
  },

  async createSkillRequest(payload: {
    name: string;
    category: number;
    justification?: string;
  }): Promise<SkillRequest> {
    const { data } = await api.post<SkillRequest>('/students/me/skill-requests/', payload);
    return data;
  },
};

function createCrudResource<T>(endpoint: string) {
  return {
    async list(params?: QueryParams): Promise<PaginatedResponse<T>> {
      const { data } = await api.get<PaginatedResponse<T>>(endpoint, {
        params: cleanParams(params),
      });
      return data;
    },
    async create(payload: FormData | Record<string, unknown>): Promise<T> {
      const { data } = await api.post<T>(endpoint, payload);
      return data;
    },
    async update(id: number, payload: FormData | Record<string, unknown>): Promise<T> {
      const { data } = await api.patch<T>(`${endpoint}${id}/`, payload);
      return data;
    },
    async remove(id: number): Promise<void> {
      await api.delete(`${endpoint}${id}/`);
    },
  };
}

export const coursesService = createCrudResource<CourseCertification>('/students/me/courses/');
export const experiencesService = createCrudResource<TrainingExperience>('/students/me/experiences/');
export const projectsService = createCrudResource<ProjectItem>('/students/me/projects/');
export const activitiesService = createCrudResource<ActivityItem>('/students/me/activities/');
export const achievementsService = createCrudResource<AchievementItem>('/students/me/achievements/');
export const linksService = createCrudResource<ProfessionalLinkItem>('/students/me/links/');

export const adminService = {
  async getOverview(): Promise<AdminOverview> {
    const { data } = await api.get<AdminOverview>('/admin/overview/');
    return data;
  },

  async listStudents(params?: QueryParams): Promise<PaginatedResponse<AdminStudentAccount>> {
    const { data } = await api.get<PaginatedResponse<AdminStudentAccount>>('/admin/students/', {
      params: cleanParams(params),
    });
    return data;
  },

  async toggleStudentActive(id: number, isActive: boolean): Promise<AdminStudentAccount> {
    const { data } = await api.patch<AdminStudentAccount>(`/admin/students/${id}/`, {
      is_active: isActive,
    });
    return data;
  },

  async listAdminSkills(params?: QueryParams): Promise<PaginatedResponse<ApprovedSkill>> {
    const { data } = await api.get<PaginatedResponse<ApprovedSkill>>('/admin/skills/', {
      params: cleanParams(params),
    });
    return data;
  },

  async createSkill(payload: { name: string; category: number; is_active?: boolean }): Promise<ApprovedSkill> {
    const { data } = await api.post<ApprovedSkill>('/admin/skills/', payload);
    return data;
  },

  async updateSkill(
    id: number,
    payload: Partial<{ name: string; category: number; is_active: boolean }>,
  ): Promise<ApprovedSkill> {
    const { data } = await api.patch<ApprovedSkill>(`/admin/skills/${id}/`, payload);
    return data;
  },

  async listSkillRequests(params?: QueryParams): Promise<PaginatedResponse<SkillRequest>> {
    const { data } = await api.get<PaginatedResponse<SkillRequest>>('/admin/skill-requests/', {
      params: cleanParams(params),
    });
    return data;
  },

  async approveSkillRequest(id: number, adminNote?: string): Promise<SkillRequest> {
    const { data } = await api.post<SkillRequest>(`/admin/skill-requests/${id}/approve/`, {
      admin_note: adminNote || 'Approved by administrator.',
    });
    return data;
  },

  async rejectSkillRequest(id: number, adminNote: string): Promise<SkillRequest> {
    const { data } = await api.post<SkillRequest>(`/admin/skill-requests/${id}/reject/`, {
      admin_note: adminNote,
    });
    return data;
  },

  async listOptions(endpoint: string): Promise<OptionItem[]> {
    const { data } = await api.get<OptionItem[]>(endpoint);
    return data;
  },

  async createOption(endpoint: string, payload: { name: string; is_active?: boolean }): Promise<OptionItem> {
    const { data } = await api.post<OptionItem>(endpoint, payload);
    return data;
  },

  async updateOption(
    endpoint: string,
    id: number,
    payload: Partial<{ name: string; is_active: boolean }>,
  ): Promise<OptionItem> {
    const { data } = await api.patch<OptionItem>(`${endpoint}${id}/`, payload);
    return data;
  },

  async listPlatforms(): Promise<ApprovedPlatform[]> {
    const { data } = await api.get<ApprovedPlatform[]>('/admin/platforms/');
    return data;
  },

  async createPlatform(payload: {
    name: string;
    allowed_domains: string[];
    allow_subdomains: boolean;
    icon: string;
    is_active: boolean;
  }): Promise<ApprovedPlatform> {
    const { data } = await api.post<ApprovedPlatform>('/admin/platforms/', payload);
    return data;
  },

  async updatePlatform(
    id: number,
    payload: Partial<{
      name: string;
      allowed_domains: string[];
      allow_subdomains: boolean;
      icon: string;
      is_active: boolean;
    }>,
  ): Promise<ApprovedPlatform> {
    const { data } = await api.patch<ApprovedPlatform>(`/admin/platforms/${id}/`, payload);
    return data;
  },
};
