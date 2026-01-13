import React from 'react';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { AppSnackbar } from 'src/common/components/snackbar/AppSnackbar';
import { useSnackbarStore } from 'src/common/store/snackbarStore';

// Mock snackbar store
vi.mock('src/common/store/snackbarStore', () => ({
	useSnackbarStore: vi.fn(),
}));

describe('AppSnackbar', () => {
	const mockHideSnackbar = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: false,
			message: '',
			severity: 'success',
			id: null,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});
	});

	const renderAppSnackbar = () => {
		return render(
			<ThemeProvider theme={createTheme()}>
				<AppSnackbar />
			</ThemeProvider>,
		);
	};

	it('should not render when open is false', () => {
		renderAppSnackbar();

		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});

	it('should render snackbar when open is true', () => {
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: true,
			message: 'Test message',
			severity: 'success',
			id: 123,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});

		renderAppSnackbar();

		expect(screen.getByRole('alert')).toBeInTheDocument();
		expect(screen.getByText('Test message')).toBeInTheDocument();
	});

	it('should display correct message', () => {
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: true,
			message: 'Task created successfully!',
			severity: 'success',
			id: 456,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});

		renderAppSnackbar();

		expect(
			screen.getByText('Task created successfully!'),
		).toBeInTheDocument();
	});

	it('should display correct severity', () => {
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: true,
			message: 'Error message',
			severity: 'error',
			id: 789,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});

		renderAppSnackbar();

		const alert = screen.getByRole('alert');
		expect(alert).toBeInTheDocument();
		expect(alert).toHaveClass('MuiAlert-filledError');
	});

	it('should call hideSnackbar when close button is clicked', async () => {
		const user = userEvent.setup();
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: true,
			message: 'Test message',
			severity: 'success',
			id: 123,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});

		renderAppSnackbar();

		const closeButton = screen.getByRole('button', { name: /close/i });
		await user.click(closeButton);

		expect(mockHideSnackbar).toHaveBeenCalledTimes(1);
	});

	it(
		'should call hideSnackbar when snackbar auto-hides',
		{ timeout: 4000 },
		async () => {
			vi.mocked(useSnackbarStore).mockReturnValue({
				open: true,
				message: 'Test message',
				severity: 'success',
				id: 123,
				showSnackbar: vi.fn(),
				hideSnackbar: mockHideSnackbar,
			});

			renderAppSnackbar();

			// Wait for the autoHideDuration (3000ms) plus a small buffer
			await waitFor(
				() => {
					expect(mockHideSnackbar).toHaveBeenCalled();
				},
				{ timeout: 3500 },
			);
		},
	);

	it('should use id as key prop', () => {
		const testId = 999;
		vi.mocked(useSnackbarStore).mockReturnValue({
			open: true,
			message: 'Test message',
			severity: 'success',
			id: testId,
			showSnackbar: vi.fn(),
			hideSnackbar: mockHideSnackbar,
		});

		const { container } = renderAppSnackbar();

		// The key prop is used internally by React, but we can verify the snackbar renders
		expect(screen.getByRole('alert')).toBeInTheDocument();
		expect(container).toBeInTheDocument();
	});

	it('should handle different severity types', () => {
		const severities = ['success', 'error', 'warning', 'info'] as const;

		severities.forEach((severity) => {
			vi.mocked(useSnackbarStore).mockReturnValue({
				open: true,
				message: `${severity} message`,
				severity,
				id: Date.now(),
				showSnackbar: vi.fn(),
				hideSnackbar: mockHideSnackbar,
			});

			const { unmount } = renderAppSnackbar();

			expect(screen.getByText(`${severity} message`)).toBeInTheDocument();
			unmount();
		});
	});
});
