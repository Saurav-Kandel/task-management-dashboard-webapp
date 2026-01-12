import React from 'react';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import {
	TaskForm,
	getColorByPriority,
} from 'src/features/task/components/TaskForm';
import type { TaskFormData } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { getDefaultDueDate } from 'src/utils/task';

// Mock useTaskStore
const mockAddTask = vi.fn();
const mockUpdateTask = vi.fn();

vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
}));

// Mock getDefaultDueDate
vi.mock('src/utils/task', () => ({
	getDefaultDueDate: vi.fn(() => '2026-01-22T00:00:00.000Z'),
}));

// Helper function to render TaskForm with LocalizationProvider
const renderTaskForm = (props: Parameters<typeof TaskForm>[0]) => {
	return render(
		<LocalizationProvider dateAdapter={AdapterDayjs}>
			<TaskForm {...props} />
		</LocalizationProvider>,
	);
};

describe('TaskForm', () => {
	const mockOnClose = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useTaskStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					addTask: mockAddTask,
					updateTask: mockUpdateTask,
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			return { addTask: mockAddTask, updateTask: mockUpdateTask } as any;
		});
	});

	describe('getColorByPriority', () => {
		it('should return correct color for critical priority', () => {
			expect(getColorByPriority('critical')).toBe('#cf3638');
		});

		it('should return correct color for high priority', () => {
			expect(getColorByPriority('high')).toBe('#f44336');
		});

		it('should return correct color for medium priority', () => {
			expect(getColorByPriority('medium')).toBe('#ff9800');
		});

		it('should return correct color for low priority', () => {
			expect(getColorByPriority('low')).toBe('#2196f3');
		});

		it('should return default color for unknown priority', () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			expect(getColorByPriority('unknown' as any)).toBe('#2196f3');
		});
	});

	describe('Form rendering', () => {
		it('should render title input', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(
				screen.getByPlaceholderText('What needs to be done?'),
			).toBeInTheDocument();
		});

		it('should render description input', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(
				screen.getByPlaceholderText('Description...'),
			).toBeInTheDocument();
		});

		it('should render status select', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
		});

		it('should render priority select', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(screen.getByLabelText(/priority/i)).toBeInTheDocument();
		});

		it('should render due date picker', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
		});

		it('should render cancel button', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(
				screen.getByRole('button', { name: /cancel/i }),
			).toBeInTheDocument();
		});

		it('should render save button in create mode', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(
				screen.getByRole('button', { name: /save task/i }),
			).toBeInTheDocument();
		});

		it('should render update button in edit mode', () => {
			const initialData: TaskFormData = {
				title: 'Existing Task',
				description: 'Existing Description',
				dueDate: '2026-01-25T00:00:00.000Z',
				status: 'todo',
				priority: 'high',
			};

			renderTaskForm({
				onClose: mockOnClose,
				initialData,
				taskId: 'task-1',
			});

			expect(
				screen.getByRole('button', { name: /update task/i }),
			).toBeInTheDocument();
		});

		it('should populate form with initial data in edit mode', () => {
			const initialData: TaskFormData = {
				title: 'Existing Task',
				description: 'Existing Description',
				dueDate: '2026-01-25T00:00:00.000Z',
				status: 'todo',
				priority: 'high',
			};

			renderTaskForm({
				onClose: mockOnClose,
				initialData,
				taskId: 'task-1',
			});

			expect(
				screen.getByDisplayValue('Existing Task'),
			).toBeInTheDocument();
			expect(
				screen.getByDisplayValue('Existing Description'),
			).toBeInTheDocument();
		});
	});

	describe('Form submission', () => {
		it('should call addTask when form is submitted in create mode', async () => {
			const user = userEvent.setup();
			renderTaskForm({ onClose: mockOnClose });

			const titleInput = screen.getByPlaceholderText(
				'What needs to be done?',
			);
			const descriptionInput =
				screen.getByPlaceholderText('Description...');
			const submitButton = screen.getByRole('button', {
				name: /save task/i,
			});

			await user.type(titleInput, 'New Task');
			await user.type(descriptionInput, 'New Description');
			await user.click(submitButton);

			await waitFor(() => {
				expect(mockAddTask).toHaveBeenCalled();
			});

			expect(mockOnClose).toHaveBeenCalled();
		});

		it('should call updateTask when form is submitted in edit mode', async () => {
			const user = userEvent.setup();
			const initialData: TaskFormData = {
				title: 'Existing Task',
				description: 'Existing Description',
				dueDate: '2026-01-25T00:00:00.000Z',
				status: 'todo',
				priority: 'high',
			};

			renderTaskForm({
				onClose: mockOnClose,
				initialData,
				taskId: 'task-1',
			});

			const titleInput = screen.getByDisplayValue('Existing Task');
			const submitButton = screen.getByRole('button', {
				name: /update task/i,
			});

			await user.clear(titleInput);
			await user.type(titleInput, 'Updated Task');
			await user.click(submitButton);

			await waitFor(() => {
				expect(mockUpdateTask).toHaveBeenCalledWith(
					'task-1',
					expect.any(Object),
				);
			});

			expect(mockOnClose).toHaveBeenCalled();
		});

		it('should call onClose when cancel button is clicked', async () => {
			const user = userEvent.setup();
			renderTaskForm({ onClose: mockOnClose });

			const cancelButton = screen.getByRole('button', {
				name: /cancel/i,
			});
			await user.click(cancelButton);

			expect(mockOnClose).toHaveBeenCalled();
		});
	});

	describe('Form validation', () => {
		it('should show validation error for empty title', async () => {
			const user = userEvent.setup();
			renderTaskForm({ onClose: mockOnClose });

			const submitButton = screen.getByRole('button', {
				name: /save task/i,
			});
			await user.click(submitButton);

			await waitFor(() => {
				expect(
					screen.getByText(/title is required/i),
				).toBeInTheDocument();
			});
		});

		it('should show validation error for empty description', async () => {
			const user = userEvent.setup();
			renderTaskForm({ onClose: mockOnClose });

			const titleInput = screen.getByPlaceholderText(
				'What needs to be done?',
			);
			const submitButton = screen.getByRole('button', {
				name: /save task/i,
			});

			await user.type(titleInput, 'Test Title');
			await user.click(submitButton);

			await waitFor(() => {
				expect(
					screen.getByText(/description is required/i),
				).toBeInTheDocument();
			});
		});
	});

	describe('Default values', () => {
		it('should use default due date when no initial data provided', () => {
			renderTaskForm({ onClose: mockOnClose });

			expect(getDefaultDueDate).toHaveBeenCalled();
		});

		it('should use default status when no initial data provided', () => {
			renderTaskForm({ onClose: mockOnClose });

			const statusSelect = screen.getByLabelText(/status/i);
			expect(statusSelect).toHaveTextContent(/todo/i);
		});

		it('should use default priority when no initial data provided', () => {
			renderTaskForm({ onClose: mockOnClose });

			const prioritySelect = screen.getByLabelText(/priority/i);
			expect(prioritySelect).toHaveTextContent(/medium/i);
		});
	});

	describe('DatePicker onChange handler', () => {
		it('should handle null value in DatePicker onChange', async () => {
			const user = userEvent.setup();
			const initialData: TaskFormData = {
				title: 'Test Task',
				description: 'Test Description',
				dueDate: '2026-01-25T00:00:00.000Z',
				status: 'todo',
				priority: 'medium',
			};

			renderTaskForm({
				onClose: mockOnClose,
				initialData,
			});

			const dueDateInput = screen.getByLabelText(/due date/i);

			// Clear the date field (triggers null case)
			await user.clear(dueDateInput);

			const submitButton = screen.getByRole('button', {
				name: /save task/i,
			});
			await user.click(submitButton);

			await waitFor(() => {
				expect(
					screen.getByText(/due date is required/i),
				).toBeInTheDocument();
			});
		});
	});
});
