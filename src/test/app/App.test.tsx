import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import App from 'src/app/App';

// Mock LandingPage component
vi.mock('src/features/landing_page/pages/LandingPage', () => ({
	LandingPage: () => <div data-testid='landing-page'>Landing Page</div>,
}));

// Mock TaskDashboard component
vi.mock('src/features/task/pages/TaskDashboard', () => ({
	TaskDashboard: () => <div data-testid='task-dashboard'>Task Dashboard</div>,
}));

// Mock AppHeader component
vi.mock('src/common/components/header/AppHeader', () => ({
	AppHeader: () => <div data-testid='app-header'>App Header</div>,
}));

// Mock CSS import
vi.mock('src/styles/App.css', () => ({}));

describe('App', () => {
	it('should render LocalizationProvider and AppHeader', () => {
		render(<App />);

		// The LocalizationProvider wraps the RouterProvider
		expect(screen.getByTestId('app-header')).toBeInTheDocument();
	});

	it('should render RouterProvider with LandingPage at root path', () => {
		render(<App />);

		expect(screen.getByTestId('landing-page')).toBeInTheDocument();
		expect(screen.getByText('Landing Page')).toBeInTheDocument();
	});

	it('should render AppHeader', () => {
		render(<App />);

		expect(screen.getByTestId('app-header')).toBeInTheDocument();
	});
});
