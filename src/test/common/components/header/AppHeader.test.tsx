import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { AppHeader } from 'src/common/components/header/AppHeader';
import { useSnackbarStore } from 'src/common/store/snackbarStore';
import { useThemeStore } from 'src/common/store/themeStore';
import { sessionStorage } from 'src/utils/storage';

// Mock stores
vi.mock('src/common/store/themeStore', () => ({
	useThemeStore: vi.fn(),
}));

vi.mock('src/common/store/snackbarStore', () => ({
	useSnackbarStore: vi.fn(),
}));

// Mock sessionStorage
vi.mock('src/utils/storage', () => ({
	sessionStorage: {
		get: vi.fn(),
		set: vi.fn(),
		remove: vi.fn(),
	},
}));

describe('AppHeader', () => {
	const mockToggleTheme = vi.fn();
	const mockShowSnackbar = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useThemeStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					mode: 'light',
					toggleTheme: mockToggleTheme,
					setTheme: vi.fn(),
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				mode: 'light',
				toggleTheme: mockToggleTheme,
				setTheme: vi.fn(),
			};
		});

		vi.mocked(useSnackbarStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					showSnackbar: mockShowSnackbar,
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return { showSnackbar: mockShowSnackbar };
		});
	});

	const renderAppHeader = (initialEntries = ['/']) => {
		return render(
			<MemoryRouter initialEntries={initialEntries}>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'light' } })}
				>
					<AppHeader />
				</ThemeProvider>
			</MemoryRouter>,
		);
	};

	it('should render the header with title', () => {
		renderAppHeader();

		expect(
			screen.getByText('Task Management Dashboard'),
		).toBeInTheDocument();
		expect(screen.getByTestId('app-header')).toBeInTheDocument();
	});

	it('should display greeting message when userName is present', () => {
		vi.mocked(sessionStorage.get).mockReturnValue('John Doe');

		renderAppHeader();

		expect(screen.getByTestId('greeting-message')).toBeInTheDocument();
		expect(screen.getByText('Welcome, John Doe!')).toBeInTheDocument();
	});

	it('should not display greeting message when userName is not present', () => {
		vi.mocked(sessionStorage.get).mockReturnValue(null);

		renderAppHeader();

		expect(
			screen.queryByTestId('greeting-message'),
		).not.toBeInTheDocument();
	});

	it('should render settings button', () => {
		renderAppHeader();

		expect(screen.getByTestId('settings-button')).toBeInTheDocument();
		expect(screen.getByLabelText('settings')).toBeInTheDocument();
	});

	it('should open settings menu when settings button is clicked', async () => {
		const user = userEvent.setup();
		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		expect(
			screen.getByTestId('toggle-theme-menu-item'),
		).toBeInTheDocument();
		expect(screen.getByText('Toggle Theme')).toBeInTheDocument();
	});

	it('should close settings menu when menu item is clicked', async () => {
		const user = userEvent.setup();
		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		const toggleThemeMenuItem = screen.getByTestId(
			'toggle-theme-menu-item',
		);
		await user.click(toggleThemeMenuItem);

		await waitFor(() => {
			expect(
				screen.queryByTestId('toggle-theme-menu-item'),
			).not.toBeInTheDocument();
		});
	});

	it('should toggle theme and show snackbar when toggle theme menu item is clicked', async () => {
		const user = userEvent.setup();
		vi.mocked(useThemeStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					mode: 'light',
					toggleTheme: mockToggleTheme,
					setTheme: vi.fn(),
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				mode: 'light',
				toggleTheme: mockToggleTheme,
				setTheme: vi.fn(),
			};
		});

		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		const toggleThemeMenuItem = screen.getByTestId(
			'toggle-theme-menu-item',
		);
		await user.click(toggleThemeMenuItem);

		expect(mockToggleTheme).toHaveBeenCalledTimes(1);
		expect(mockShowSnackbar).toHaveBeenCalledWith(
			'Switched to dark theme',
			'success',
		);
	});

	it('should show correct snackbar message when toggling from dark to light', async () => {
		const user = userEvent.setup();
		vi.mocked(useThemeStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					mode: 'dark',
					toggleTheme: mockToggleTheme,
					setTheme: vi.fn(),
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				mode: 'dark',
				toggleTheme: mockToggleTheme,
				setTheme: vi.fn(),
			};
		});

		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		const toggleThemeMenuItem = screen.getByTestId(
			'toggle-theme-menu-item',
		);
		await user.click(toggleThemeMenuItem);

		expect(mockShowSnackbar).toHaveBeenCalledWith(
			'Switched to light theme',
			'success',
		);
	});

	it('should display dark mode icon when theme is light', async () => {
		const user = userEvent.setup();
		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		const menuItem = screen.getByTestId('toggle-theme-menu-item');
		expect(menuItem).toBeInTheDocument();
	});

	it('should display light mode icon when theme is dark', async () => {
		const user = userEvent.setup();
		vi.mocked(useThemeStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					mode: 'dark',
					toggleTheme: mockToggleTheme,
					setTheme: vi.fn(),
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				mode: 'dark',
				toggleTheme: mockToggleTheme,
				setTheme: vi.fn(),
			};
		});

		renderAppHeader();

		const settingsButton = screen.getByTestId('settings-button');
		await user.click(settingsButton);

		const menuItem = screen.getByTestId('toggle-theme-menu-item');
		expect(menuItem).toBeInTheDocument();
	});

	it('should update userName when location changes', () => {
		vi.mocked(sessionStorage.get).mockReturnValue(null);

		const { rerender } = renderAppHeader(['/dashboard']);

		expect(
			screen.queryByTestId('greeting-message'),
		).not.toBeInTheDocument();

		vi.mocked(sessionStorage.get).mockReturnValue('Jane Doe');

		rerender(
			<MemoryRouter initialEntries={['/dashboard']}>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'light' } })}
				>
					<AppHeader />
				</ThemeProvider>
			</MemoryRouter>,
		);
	});

	it('should update userName when theme mode changes', () => {
		vi.mocked(sessionStorage.get).mockReturnValue('Test User');

		const { rerender } = renderAppHeader();

		expect(screen.getByText('Welcome, Test User!')).toBeInTheDocument();

		// Change theme mode
		vi.mocked(useThemeStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					mode: 'dark',
					toggleTheme: mockToggleTheme,
					setTheme: vi.fn(),
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				mode: 'dark',
				toggleTheme: mockToggleTheme,
				setTheme: vi.fn(),
			};
		});

		rerender(
			<MemoryRouter initialEntries={['/']}>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'dark' } })}
				>
					<AppHeader />
				</ThemeProvider>
			</MemoryRouter>,
		);

		expect(screen.getByText('Welcome, Test User!')).toBeInTheDocument();
	});
});
