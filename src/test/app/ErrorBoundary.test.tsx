import React from 'react';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { ErrorBoundary } from 'src/app/ErrorBoundary';

// Component that throws an error for testing
const ThrowError: React.FC<{ shouldThrow?: boolean }> = ({ shouldThrow }) => {
	if (shouldThrow) {
		throw new Error('Test error');
	}
	return <div>No error</div>;
};

describe('ErrorBoundary', () => {
	beforeEach(() => {
		// Suppress console.error for error boundary tests
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});

	it('should render children when there is no error', () => {
		render(
			<ThemeProvider theme={createTheme()}>
				<ErrorBoundary>
					<ThrowError shouldThrow={false} />
				</ErrorBoundary>
			</ThemeProvider>,
		);

		expect(screen.getByText('No error')).toBeInTheDocument();
	});

	it('should catch error and display error message', () => {
		render(
			<ThemeProvider theme={createTheme()}>
				<ErrorBoundary>
					<ThrowError shouldThrow={true} />
				</ErrorBoundary>
			</ThemeProvider>,
		);

		expect(
			screen.getByText('Something went wrong. Please refresh the page.'),
		).toBeInTheDocument();
	});

	it('should call console.error when error is caught', () => {
		const consoleErrorSpy = vi
			.spyOn(console, 'error')
			.mockImplementation(() => {});

		render(
			<ThemeProvider theme={createTheme()}>
				<ErrorBoundary>
					<ThrowError shouldThrow={true} />
				</ErrorBoundary>
			</ThemeProvider>,
		);

		expect(consoleErrorSpy).toHaveBeenCalled();
		expect(consoleErrorSpy).toHaveBeenCalledWith(
			'ErrorBoundary caught an error:',
			expect.any(Error),
			expect.any(Object),
		);

		consoleErrorSpy.mockRestore();
	});

	it('should use getDerivedStateFromError to set hasError state', () => {
		render(
			<ThemeProvider theme={createTheme()}>
				<ErrorBoundary>
					<ThrowError shouldThrow={true} />
				</ErrorBoundary>
			</ThemeProvider>,
		);

		// Error boundary should show error message, not children
		expect(screen.queryByText('No error')).not.toBeInTheDocument();
		expect(
			screen.getByText('Something went wrong. Please refresh the page.'),
		).toBeInTheDocument();
	});
});
