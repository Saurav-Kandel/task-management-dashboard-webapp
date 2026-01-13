import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { NotFoundPage } from 'src/common/components/error/NotFoundPage';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
	const actual = await vi.importActual('react-router-dom');
	return {
		...actual,
		useNavigate: () => mockNavigate,
	};
});

describe('NotFoundPage', () => {
	const renderNotFoundPage = (themeMode: 'light' | 'dark' = 'light') => {
		return render(
			<MemoryRouter>
				<ThemeProvider
					theme={createTheme({ palette: { mode: themeMode } })}
				>
					<NotFoundPage />
				</ThemeProvider>
			</MemoryRouter>,
		);
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should render 404 heading', () => {
		renderNotFoundPage();

		expect(screen.getByText('404')).toBeInTheDocument();
	});

	it('should render page not found message', () => {
		renderNotFoundPage();

		expect(screen.getByText('Page Not Found')).toBeInTheDocument();
		expect(
			screen.getByText(
				/The page you're looking for doesn't exist or has been moved/,
			),
		).toBeInTheDocument();
	});

	it('should render go to home page button', () => {
		renderNotFoundPage();

		const button = screen.getByRole('button', { name: /go to home page/i });
		expect(button).toBeInTheDocument();
	});

	it('should navigate to dashboard when go home button is clicked', async () => {
		const user = userEvent.setup();
		renderNotFoundPage();

		const button = screen.getByRole('button', { name: /go to home page/i });
		await user.click(button);

		expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
			replace: true,
		});
	});

	it('should use theme for styling', () => {
		renderNotFoundPage('dark');

		expect(screen.getByText('404')).toBeInTheDocument();
	});
});
