import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { STORAGE_KEYS } from 'src/constants/task';
import { LandingPage } from 'src/features/landing_page/pages/LandingPage';
import { sessionStorage } from 'src/utils/storage';

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
	const actual = await vi.importActual('react-router-dom');
	return {
		...actual,
		useNavigate: vi.fn(() => mockNavigate),
	};
});

// Mock sessionStorage
vi.mock('src/utils/storage', () => ({
	sessionStorage: {
		get: vi.fn(),
		set: vi.fn(),
		remove: vi.fn(),
	},
}));

describe('LandingPage', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(sessionStorage.remove).mockReturnValue(undefined);
		vi.mocked(sessionStorage.set).mockReturnValue(undefined);
	});

	const renderLandingPage = () => {
		return render(
			<MemoryRouter>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'light' } })}
				>
					<LandingPage />
				</ThemeProvider>
			</MemoryRouter>,
		);
	};

	it('should render the landing page', () => {
		renderLandingPage();

		expect(
			screen.getByText('Task Management Dashboard'),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Welcome! Get started by entering your name/i),
		).toBeInTheDocument();
	});

	it('should render user name input field', () => {
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		expect(input).toBeInTheDocument();
		expect(screen.getByLabelText('Enter your name')).toBeInTheDocument();
		expect(
			screen.getByPlaceholderText('Your name (optional)'),
		).toBeInTheDocument();
	});

	it('should render disclaimer text', () => {
		renderLandingPage();

		const disclaimer = screen.getByTestId('disclaimer');
		expect(disclaimer).toBeInTheDocument();
		expect(
			screen.getByText(
				/This information is optional and is only used within the application/i,
			),
		).toBeInTheDocument();
	});

	it('should render continue button', () => {
		renderLandingPage();

		const continueButton = screen.getByTestId('continue-button');
		expect(continueButton).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: /continue/i }),
		).toBeInTheDocument();
	});

	it('should remove userName from sessionStorage on mount', () => {
		renderLandingPage();

		expect(sessionStorage.remove).toHaveBeenCalledWith(
			STORAGE_KEYS.USER_NAME,
		);
	});

	it('should update userName state when input changes', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, 'John Doe');

		expect(inputElement.value).toBe('John Doe');
	});

	it('should navigate to dashboard when continue button is clicked without name', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const continueButton = screen.getByTestId('continue-button');
		await user.click(continueButton);

		expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
			replace: true,
		});
		expect(sessionStorage.set).not.toHaveBeenCalled();
	});

	it('should save userName and navigate to dashboard when continue button is clicked with name', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, 'Jane Doe');

		const continueButton = screen.getByTestId('continue-button');
		await user.click(continueButton);

		expect(sessionStorage.set).toHaveBeenCalledWith(
			STORAGE_KEYS.USER_NAME,
			'Jane Doe',
		);
		expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
			replace: true,
		});
	});

	it('should trim userName before saving', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, '  John Doe  ');

		const continueButton = screen.getByTestId('continue-button');
		await user.click(continueButton);

		expect(sessionStorage.set).toHaveBeenCalledWith(
			STORAGE_KEYS.USER_NAME,
			'John Doe',
		);
	});

	it('should navigate to dashboard when Enter key is pressed in input field', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, 'Test User');
		await user.keyboard('{Enter}');

		expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
			replace: true,
		});
		expect(sessionStorage.set).toHaveBeenCalledWith(
			STORAGE_KEYS.USER_NAME,
			'Test User',
		);
	});

	it('should not navigate when other keys are pressed in input field', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, 'Test');
		await user.keyboard('{Space}');

		expect(mockNavigate).not.toHaveBeenCalled();
	});

	it('should handle empty string userName', async () => {
		const user = userEvent.setup();
		renderLandingPage();

		const input = screen.getByTestId('user-name-input');
		const inputElement = input.querySelector('input') as HTMLInputElement;
		await user.type(inputElement, '   '); // Only spaces

		const continueButton = screen.getByTestId('continue-button');
		await user.click(continueButton);

		// Empty string after trim should not save
		expect(sessionStorage.set).not.toHaveBeenCalled();
		expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
			replace: true,
		});
	});

	it('should render with dark theme', () => {
		render(
			<MemoryRouter>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'dark' } })}
				>
					<LandingPage />
				</ThemeProvider>
			</MemoryRouter>,
		);

		expect(
			screen.getByText('Task Management Dashboard'),
		).toBeInTheDocument();
	});

	it('should render with light theme', () => {
		render(
			<MemoryRouter>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'light' } })}
				>
					<LandingPage />
				</ThemeProvider>
			</MemoryRouter>,
		);

		expect(
			screen.getByText('Task Management Dashboard'),
		).toBeInTheDocument();
	});
});
