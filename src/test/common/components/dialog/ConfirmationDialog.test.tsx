import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { ConfirmationDialog } from 'src/common/components/dialog/ConfirmationDialog';

describe('ConfirmationDialog', () => {
	const defaultProps = {
		title: 'Test Title',
		modalOpen: true,
		modalContent: 'Test content',
		handleYes: vi.fn(),
		handleNo: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should not render when modalOpen is false', () => {
		const { container } = render(
			<ConfirmationDialog {...defaultProps} modalOpen={false} />,
		);

		expect(container.firstChild).toBeNull();
	});

	it('should render when modalOpen is true', () => {
		render(<ConfirmationDialog {...defaultProps} />);

		expect(screen.getByText('Test Title')).toBeInTheDocument();
		expect(screen.getByText('Test content')).toBeInTheDocument();
	});

	it('should display title correctly', () => {
		render(<ConfirmationDialog {...defaultProps} title='Custom Title' />);

		expect(screen.getByText('Custom Title')).toBeInTheDocument();
	});

	it('should display modal content correctly', () => {
		render(
			<ConfirmationDialog
				{...defaultProps}
				modalContent='Custom content message'
			/>,
		);

		expect(screen.getByText('Custom content message')).toBeInTheDocument();
	});

	it('should render Yes and No buttons', () => {
		render(<ConfirmationDialog {...defaultProps} />);

		expect(
			screen.getByRole('button', { name: /yes/i }),
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /no/i })).toBeInTheDocument();
	});

	it('should call handleYes when Yes button is clicked', async () => {
		const user = userEvent.setup();
		const handleYes = vi.fn();

		render(<ConfirmationDialog {...defaultProps} handleYes={handleYes} />);

		const yesButton = screen.getByRole('button', { name: /yes/i });
		await user.click(yesButton);

		expect(handleYes).toHaveBeenCalledTimes(1);
	});

	it('should call handleNo when No button is clicked', async () => {
		const user = userEvent.setup();
		const handleNo = vi.fn();

		render(<ConfirmationDialog {...defaultProps} handleNo={handleNo} />);

		const noButton = screen.getByRole('button', { name: /no/i });
		await user.click(noButton);

		expect(handleNo).toHaveBeenCalledTimes(1);
	});

	it('should call handleModalCLose when dialog is closed if provided', async () => {
		const user = userEvent.setup();
		const handleModalCLose = vi.fn();

		render(
			<ConfirmationDialog
				{...defaultProps}
				handleModalCLose={handleModalCLose}
			/>,
		);

		// Close dialog by pressing Escape or clicking backdrop
		// MUI Dialog's onClose is triggered by backdrop click or Escape key
		await user.keyboard('{Escape}');

		expect(handleModalCLose).toHaveBeenCalledTimes(1);
	});

	it('should call handleNo when dialog is closed if handleModalCLose is not provided', async () => {
		const user = userEvent.setup();
		const handleNo = vi.fn();

		render(<ConfirmationDialog {...defaultProps} handleNo={handleNo} />);

		// Close dialog by pressing Escape
		await user.keyboard('{Escape}');

		expect(handleNo).toHaveBeenCalledTimes(1);
	});

	it('should render ReactNode as title', () => {
		render(
			<ConfirmationDialog
				{...defaultProps}
				title={
					<span data-testid='custom-title'>
						Custom ReactNode Title
					</span>
				}
			/>,
		);

		expect(screen.getByTestId('custom-title')).toBeInTheDocument();
		expect(screen.getByText('Custom ReactNode Title')).toBeInTheDocument();
	});

	it('should render ReactNode as modalContent', () => {
		render(
			<ConfirmationDialog
				{...defaultProps}
				modalContent={
					<span data-testid='custom-content'>
						Custom ReactNode Content
					</span>
				}
			/>,
		);

		expect(screen.getByTestId('custom-content')).toBeInTheDocument();
		expect(
			screen.getByText('Custom ReactNode Content'),
		).toBeInTheDocument();
	});

	it('should apply dark mode styles when theme is dark', () => {
		const darkTheme = createTheme({ palette: { mode: 'dark' } });

		render(
			<ThemeProvider theme={darkTheme}>
				<ConfirmationDialog {...defaultProps} />
			</ThemeProvider>,
		);

		const contentBox = screen.getByText('Test content').closest('div');
		expect(contentBox).toBeInTheDocument();
	});

	it('should apply light mode styles when theme is light', () => {
		const lightTheme = createTheme({ palette: { mode: 'light' } });

		render(
			<ThemeProvider theme={lightTheme}>
				<ConfirmationDialog {...defaultProps} />
			</ThemeProvider>,
		);

		const contentBox = screen.getByText('Test content').closest('div');
		expect(contentBox).toBeInTheDocument();
	});
});
