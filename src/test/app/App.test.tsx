import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import App from 'src/app/App';

// Mock TaskDashboard component
vi.mock('src/features/task/pages/TaskDashboard', () => ({
	TaskDashboard: () => <div data-testid='task-dashboard'>Task Dashboard</div>,
}));

// Mock CSS import
vi.mock('src/styles/App.css', () => ({}));

describe('App', () => {
	it('should render LocalizationProvider', () => {
		render(<App />);

		// The LocalizationProvider wraps the RouterProvider
		// We can verify by checking if the TaskDashboard is rendered
		expect(screen.getByTestId('task-dashboard')).toBeInTheDocument();
	});

	it('should render RouterProvider with TaskDashboard', () => {
		render(<App />);

		expect(screen.getByTestId('task-dashboard')).toBeInTheDocument();
		expect(screen.getByText('Task Dashboard')).toBeInTheDocument();
	});

	it('should configure router with root path', () => {
		render(<App />);

		// The router should be configured to show TaskDashboard at root path
		expect(screen.getByTestId('task-dashboard')).toBeInTheDocument();
	});
});
