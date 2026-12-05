import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../routes/AppRoutes';
import { authService } from '../services/authService';
import { studentService } from '../services/resourceService';

vi.mock('../services/authService', () => ({
  authService: {
    ensureCsrf: vi.fn().mockResolvedValue(undefined),
    getMe: vi.fn().mockRejectedValue(new Error('Unauthenticated')),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getMetadataChoices: vi.fn().mockResolvedValue({
      faculties: ['Faculty of Engineering'],
      academic_years: ['Fourth Year'],
      proficiency_levels: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      project_statuses: ['Completed', 'In Progress', 'Planned'],
      skill_categories: [],
      course_categories: [],
      experience_types: [],
      project_categories: [],
      activity_types: [],
      achievement_categories: [],
      approved_platforms: [],
      limits: {
        bio: 300,
        summary: 250,
        description: 2000,
        title: 100,
        organization: 150,
        location: 120,
        max_image_bytes: 512000,
      },
    }),
  },
}));

vi.mock('../services/resourceService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/resourceService')>();
  return {
    ...actual,
    studentService: {
      ...actual.studentService,
      getPublicProfile: vi.fn(),
      getDashboardOverview: vi.fn(),
    },
  };
});

function renderAtRoute(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('PSU Student Skill Record Frontend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authService.ensureCsrf).mockResolvedValue(undefined);
    vi.mocked(authService.getMe).mockRejectedValue(new Error('Unauthenticated'));
  });

  it('renders the public landing page headline and CTAs', async () => {
    renderAtRoute('/');
    expect(
      await screen.findByText('Your University Journey Deserves More Than a Transcript.'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Create Your Profile').length).toBeGreaterThan(0);
    expect(screen.getByText('Explore Features')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /dashboard to /login', async () => {
    renderAtRoute('/dashboard');
    expect(await screen.findByText('Sign in to your account')).toBeInTheDocument();
  });

  it('validates login form and shows error message on empty submit', async () => {
    const user = userEvent.setup();
    renderAtRoute('/login');
    const submitBtn = await screen.findByRole('button', { name: /sign in/i });
    await user.click(submitBtn);
    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });

  it('renders a public student profile when available', async () => {
    vi.mocked(studentService.getPublicProfile).mockResolvedValue({
      full_name: 'Nourhan Adel',
      profile_picture: null,
      professional_title: 'Embedded Systems Student',
      faculty: 'Faculty of Engineering',
      department: 'Electrical Engineering',
      academic_year: 'Fourth Year',
      graduation_year: 2026,
      bio: 'Passionate about firmware and IoT.',
      career_interests: 'Embedded Linux',
      location: 'Port Said',
      public_slug: 'nourhan-adel',
      is_public: true,
      email: null,
      skills: [],
      courses: [],
      experiences: [],
      projects: [],
      activities: [],
      achievements: [],
      professional_links: [],
    });

    renderAtRoute('/students/nourhan-adel');
    await waitFor(() => {
      expect(screen.getByText('Nourhan Adel')).toBeInTheDocument();
    });
    expect(screen.getByText('Embedded Systems Student')).toBeInTheDocument();
    expect(screen.getByText(/Built with/i)).toBeInTheDocument();
  });

  it('shows unavailable state when public profile returns 404', async () => {
    vi.mocked(studentService.getPublicProfile).mockRejectedValue(new Error('Not found'));
    renderAtRoute('/students/private-student');
    expect(await screen.findByText('Profile Unavailable')).toBeInTheDocument();
  });
});
