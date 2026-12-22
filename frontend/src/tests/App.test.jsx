import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import App from '../App';

vi.mock('../services/public.service', () => ({
  publicService: {
    getProfile: vi.fn().mockResolvedValue({
      fullName: 'Alex Mercer',
      professionalTitle: 'Full-Stack Software Engineer',
      shortIntroduction: 'Building resilient full-stack systems.',
      availabilityStatus: 'available',
      availabilityLabel: 'Available for new roles',
      socialLinks: { github: 'https://github.com' },
    }),
    getSettings: vi.fn().mockResolvedValue({
      websiteName: 'DEV.FOLIO',
      navigationLinks: [
        { label: 'Home', path: '/', isVisible: true },
        { label: 'Projects', path: '/projects', isVisible: true },
      ],
    }),
    getFeaturedProjects: vi.fn().mockResolvedValue([]),
    getSkills: vi.fn().mockResolvedValue({ categories: [], skills: [] }),
    getExperience: vi.fn().mockResolvedValue([]),
    getEducation: vi.fn().mockResolvedValue([]),
    getCertificates: vi.fn().mockResolvedValue([]),
    getResume: vi.fn().mockResolvedValue(null),
  },
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    getMe: vi.fn().mockRejectedValue(new Error('Unauthorized')),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('Public Portfolio & Admin Routing', () => {
  it('renders public portfolio homepage with dynamic profile data from API', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    );

    expect(await screen.findByText('Alex Mercer')).toBeInTheDocument();
    expect(screen.getByText(/View My Projects/i)).toBeInTheDocument();
  });
});
