import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DashboardPage from '@/app/dashboard/page';

vi.mock('@/lib/context/SystemContext', () => ({
  useSystemContext: () => ({
    state: {
      session: { id: 'sess-1', costThisSession: 2.47 },
      temporal: { totalDecisions: 142 },
      risk: { score: 0.28, level: 'low', trend: 'stable' },
      interruption: null,
      health: { status: 'healthy' },
    },
    dismissInterruption: vi.fn(),
  }),
}));

vi.mock('@/components/cognitive/SystemInterruptionBanner', () => ({
  SystemInterruptionBanner: () => null,
}));

vi.mock('@/components/cognitive/EntryExperienceLoop', () => ({
  EntryExperienceLoop: () => null,
}));

describe('Dashboard Page', () => {
  it('renders the governance KPI cards', () => {
    render(<DashboardPage />);
    expect(screen.getByText('DECISIONS')).toBeInTheDocument();
    expect(screen.getByText('RISK SCORE')).toBeInTheDocument();
    expect(screen.getByText('COST TODAY')).toBeInTheDocument();
    expect(screen.getByText('MEMORIES')).toBeInTheDocument();
  });

  it('renders live governance telemetry values', () => {
    render(<DashboardPage />);
    expect(screen.getByText('142')).toBeInTheDocument();
    expect(screen.getByText('0.28')).toBeInTheDocument();
    expect(screen.getByText('2.47')).toBeInTheDocument();
  });

  it('renders the recent decisions section', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Recent Decisions')).toBeInTheDocument();
  });
});
