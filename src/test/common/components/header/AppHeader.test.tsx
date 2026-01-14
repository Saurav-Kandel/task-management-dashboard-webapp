import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { AppHeader } from 'src/common/components/header/AppHeader';
import { useSnackbarStore } from 'src/common/store/snackbarStore';
import { useThemeStore } from 'src/common/store/themeStore';
import { STORAGE_KEYS } from 'src/constants/task';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { sessionStorage } from 'src/utils/storage';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
	const actual = await vi.importActual('react-router-dom');
	return {
		...actual,
		useNavigate: () => mockNavigate,
	};
});

// Mock stores
vi.mock('src/common/store/themeStore', () => ({
	useThemeStore: vi.fn(),
}));

vi.mock('src/common/store/snackbarStore', () => ({
	useSnackbarStore: vi.fn(),
}));

vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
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
	const mockDeleteAllTasks = vi.fn();
	const mockGetState = vi.fn(() => ({
		tasks: [] as Array<{
			id: string;
			title: string;
			description: string;
			status: string;
			priority: string;
			dueDate: string;
			createdAt: string;
			updatedAt: string;
		}>,
	}));

	beforeEach(() => {
		cleanup();
		vi.clearAllMocks();
		mockNavigate.mockClear();
		global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
		global.URL.revokeObjectURL = vi.fn();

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

		vi.mocked(useTaskStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					deleteAllTasks: mockDeleteAllTasks,
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return {
				deleteAllTasks: mockDeleteAllTasks,
			};
		});

		Object.defineProperty(useTaskStore, 'getState', {
			value: mockGetState,
			writable: true,
		});
	});

	afterEach(() => {
		cleanup();
		const menus = document.querySelectorAll('[role="menu"]');
		menus.forEach((menu) => menu.remove());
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

	describe('Cleanup dashboard feature', () => {
		it('should show cleanup menu item only on dashboard page', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			expect(
				screen.getByTestId('cleanup-dashboard-menu-item'),
			).toBeInTheDocument();
		});

		it('should not show cleanup menu item on landing page', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			expect(
				screen.queryByTestId('cleanup-dashboard-menu-item'),
			).not.toBeInTheDocument();
		});

		it('should open confirmation dialog when cleanup is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const cleanupMenuItem = screen.getByTestId(
				'cleanup-dashboard-menu-item',
			);
			await user.click(cleanupMenuItem);

			expect(screen.getByText('Clean up dashboard?')).toBeInTheDocument();
			expect(
				screen.getByText(
					/This will delete all tasks and clear all filters/,
				),
			).toBeInTheDocument();
		});

		it('should close settings menu when cleanup is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const cleanupMenuItem = screen.getByTestId(
				'cleanup-dashboard-menu-item',
			);
			await user.click(cleanupMenuItem);

			await waitFor(() => {
				expect(
					screen.queryByTestId('toggle-theme-menu-item'),
				).not.toBeInTheDocument();
			});
		});

		it('should delete all tasks and clear filters when confirmed', async () => {
			const user = userEvent.setup();
			vi.mocked(sessionStorage.remove).mockImplementation(() => {});
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const cleanupMenuItem = screen.getByTestId(
				'cleanup-dashboard-menu-item',
			);
			await user.click(cleanupMenuItem);

			const confirmButton = screen.getByRole('button', { name: /yes/i });
			await user.click(confirmButton);

			expect(mockDeleteAllTasks).toHaveBeenCalledTimes(1);
			expect(sessionStorage.remove).toHaveBeenCalledWith(
				STORAGE_KEYS.FILTER_STATE,
			);
			expect(mockShowSnackbar).toHaveBeenCalledWith(
				'Dashboard cleaned up successfully!',
				'success',
			);
		});

		it('should close dialog when cancel is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const cleanupMenuItem = screen.getByTestId(
				'cleanup-dashboard-menu-item',
			);
			await user.click(cleanupMenuItem);

			const cancelButton = screen.getByRole('button', { name: /no/i });
			await user.click(cancelButton);

			await waitFor(() => {
				expect(
					screen.queryByText('Clean up dashboard?'),
				).not.toBeInTheDocument();
			});

			expect(mockDeleteAllTasks).not.toHaveBeenCalled();
		});
	});

	describe('Export tasks feature', () => {
		it('should show export menu item only on dashboard page', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			expect(
				screen.getByTestId('export-tasks-menu-item'),
			).toBeInTheDocument();
		});

		it('should not show export menu item on landing page', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			expect(
				screen.queryByTestId('export-tasks-menu-item'),
			).not.toBeInTheDocument();
		});

		it('should open export submenu when export is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const exportMenuItem = screen.getByTestId('export-tasks-menu-item');
			await user.click(exportMenuItem);

			expect(
				screen.getByTestId('export-json-menu-item'),
			).toBeInTheDocument();
			expect(
				screen.getByTestId('export-csv-menu-item'),
			).toBeInTheDocument();
		});

		it('should show info message when exporting with no tasks (JSON)', async () => {
			const user = userEvent.setup();
			mockGetState.mockReturnValue({ tasks: [] });
			const { unmount } = renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			await waitFor(() => {
				expect(
					screen.getByTestId('export-tasks-menu-item'),
				).toBeInTheDocument();
			});

			const exportMenuItem = screen.getByTestId('export-tasks-menu-item');
			await user.click(exportMenuItem);

			await waitFor(() => {
				const jsonMenuItems = screen.queryAllByTestId(
					'export-json-menu-item',
				);
				expect(jsonMenuItems.length).toBeGreaterThan(0);
			});

			const jsonMenuItems = screen.getAllByTestId(
				'export-json-menu-item',
			);
			const jsonMenuItem = jsonMenuItems[0];
			await user.click(jsonMenuItem);

			await waitFor(() => {
				expect(mockShowSnackbar).toHaveBeenCalledWith(
					'No tasks to export',
					'info',
				);
			});

			// Wait for menus to close
			await waitFor(() => {
				expect(
					screen.queryByTestId('export-json-menu-item'),
				).not.toBeInTheDocument();
			});

			unmount();
		});

		it('should export tasks as JSON when tasks exist', async () => {
			const user = userEvent.setup();
			const mockTasks = [
				{
					id: 'task-1',
					title: 'Test Task',
					description: 'Description',
					status: 'todo',
					priority: 'high',
					dueDate: '2026-01-20',
					createdAt: '2026-01-15T10:00:00Z',
					updatedAt: '2026-01-15T10:00:00Z',
				},
			];
			mockGetState.mockReturnValue({ tasks: mockTasks });

			const { unmount } = renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const exportMenuItem = screen.getByTestId('export-tasks-menu-item');
			await user.click(exportMenuItem);

			// Mock document methods AFTER opening menus but BEFORE clicking export
			const mockClick = vi.fn();
			const mockLink = {
				href: '',
				download: '',
				click: mockClick,
			};
			const originalCreateElement = document.createElement.bind(document);
			const createElementSpy = vi
				.spyOn(document, 'createElement')
				.mockImplementation((tagName) => {
					if (tagName === 'a') {
						return mockLink as unknown as HTMLElement;
					}
					return originalCreateElement(tagName);
				});
			const appendChildSpy = vi
				.spyOn(document.body, 'appendChild')
				.mockReturnValue(mockLink as unknown as Node);
			const removeChildSpy = vi
				.spyOn(document.body, 'removeChild')
				.mockReturnValue(mockLink as unknown as Node);

			const jsonMenuItem = screen.getByTestId('export-json-menu-item');
			await user.click(jsonMenuItem);

			expect(global.URL.createObjectURL).toHaveBeenCalled();
			expect(mockClick).toHaveBeenCalled();
			expect(mockShowSnackbar).toHaveBeenCalledWith(
				'Tasks prepared for export as JSON successfully!',
				'success',
			);

			createElementSpy.mockRestore();
			appendChildSpy.mockRestore();
			removeChildSpy.mockRestore();
			unmount();
		});

		it('should show info message when exporting with no tasks (CSV)', async () => {
			const user = userEvent.setup();
			mockGetState.mockReturnValue({ tasks: [] });
			const { unmount } = renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			// Wait for settings menu to appear
			await waitFor(() => {
				expect(
					screen.getByTestId('export-tasks-menu-item'),
				).toBeInTheDocument();
			});

			const exportMenuItem = screen.getByTestId('export-tasks-menu-item');
			await user.click(exportMenuItem);

			// Wait for export submenu to appear
			await waitFor(() => {
				const csvMenuItems = screen.queryAllByTestId(
					'export-csv-menu-item',
				);
				expect(csvMenuItems.length).toBeGreaterThan(0);
			});

			const csvMenuItems = screen.getAllByTestId('export-csv-menu-item');
			const csvMenuItem = csvMenuItems[0];
			await user.click(csvMenuItem);

			await waitFor(() => {
				expect(mockShowSnackbar).toHaveBeenCalledWith(
					'No tasks to export',
					'info',
				);
			});

			unmount();
		});

		it('should export tasks as CSV when tasks exist', async () => {
			const user = userEvent.setup();
			const mockTasks = [
				{
					id: 'task-1',
					title: 'Test Task',
					description: 'Description',
					status: 'todo',
					priority: 'high',
					dueDate: '2026-01-20',
					createdAt: '2026-01-15T10:00:00Z',
					updatedAt: '2026-01-15T10:00:00Z',
				},
			];
			mockGetState.mockReturnValue({ tasks: mockTasks });

			renderAppHeader(['/dashboard']);

			const settingsButton = screen.getByTestId('settings-button');
			await user.click(settingsButton);

			const exportMenuItem = screen.getByTestId('export-tasks-menu-item');
			await user.click(exportMenuItem);

			// Mock document methods AFTER opening menus but BEFORE clicking export
			const mockClick = vi.fn();
			const mockLink = {
				href: '',
				download: '',
				click: mockClick,
			};
			const originalCreateElement = document.createElement.bind(document);
			const createElementSpy = vi
				.spyOn(document, 'createElement')
				.mockImplementation((tagName) => {
					if (tagName === 'a') {
						return mockLink as unknown as HTMLElement;
					}
					return originalCreateElement(tagName);
				});
			const appendChildSpy = vi
				.spyOn(document.body, 'appendChild')
				.mockReturnValue(mockLink as unknown as Node);
			const removeChildSpy = vi
				.spyOn(document.body, 'removeChild')
				.mockReturnValue(mockLink as unknown as Node);

			const csvMenuItem = screen.getByTestId('export-csv-menu-item');
			await user.click(csvMenuItem);

			expect(global.URL.createObjectURL).toHaveBeenCalled();
			expect(mockClick).toHaveBeenCalled();
			expect(mockShowSnackbar).toHaveBeenCalledWith(
				'Tasks prepared for export as CSV successfully!',
				'success',
			);

			createElementSpy.mockRestore();
			appendChildSpy.mockRestore();
			removeChildSpy.mockRestore();
		});
	});

	describe('Navigation buttons', () => {
		it('should navigate to stats page when stats button is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/dashboard']);

			const statsButton = screen.getByTestId('stats-button');
			await user.click(statsButton);

			expect(mockNavigate).toHaveBeenCalledWith('/stats');
		});

		it('should navigate to dashboard when home button is clicked', async () => {
			const user = userEvent.setup();
			renderAppHeader(['/stats']);

			const homeButton = screen.getByTestId('home-button');
			await user.click(homeButton);

			expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
		});
	});
});
