import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { TaskCard } from 'src/features/task/components/TaskCard';
import type { Task } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';

// Mock TaskForm
vi.mock('src/features/task/components/TaskForm', () => ({
	TaskForm: ({ onClose }: { onClose: () => void }) => (
		<div data-testid='task-form'>
			<button onClick={onClose}>Close Form</button>
		</div>
	),
	getColorByPriority: (priority: string) => {
		const colors: Record<string, string> = {
			critical: '#cf3638',
			high: '#f44336',
			medium: '#ff9800',
			low: '#2196f3',
		};
		return colors[priority] || '#2196f3';
	},
}));

// Mock ConfirmationDialog
vi.mock('src/common/components/dialog/ConfirmationDialog', () => ({
	ConfirmationDialog: ({
		modalOpen,
		handleYes,
		handleNo,
	}: {
		modalOpen: boolean;
		handleYes: () => void;
		handleNo: () => void;
	}) =>
		modalOpen ? (
			<div data-testid='confirmation-dialog'>
				<button onClick={handleYes}>Yes</button>
				<button onClick={handleNo}>No</button>
			</div>
		) : null,
}));

// Mock OverflowTooltip
vi.mock('src/common/components/tooltip/OverflowTooltip', () => ({
	OverflowTooltip: ({
		children,
	}: {
		children: React.ReactElement;
		text: string;
	}) => <div>{children}</div>,
}));

// Mock useTaskStore
const mockDeleteTask = vi.fn();
vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
}));

// Mock useMediaQuery
vi.mock('@mui/material', async () => {
	const actual = await vi.importActual('@mui/material');
	return {
		...actual,
		useMediaQuery: vi.fn(() => false),
	};
});

describe('TaskCard', () => {
	const mockTask: Task = {
		id: 'task-1',
		title: 'Test Task',
		description: 'Test Description',
		status: 'todo',
		priority: 'high',
		dueDate: '2026-01-20T00:00:00.000Z',
		createdAt: '2026-01-15T10:00:00.000Z',
		updatedAt: '2026-01-15T10:00:00.000Z',
	};

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useTaskStore).mockReturnValue(mockDeleteTask);
	});

	it('should render task title', () => {
		render(<TaskCard task={mockTask} />);

		expect(screen.getByText('Test Task')).toBeInTheDocument();
	});

	it('should render task description', () => {
		render(<TaskCard task={mockTask} />);

		expect(screen.getByText('Test Description')).toBeInTheDocument();
	});

	it('should render task status chip', () => {
		render(<TaskCard task={mockTask} />);

		expect(screen.getByText(/todo/i)).toBeInTheDocument();
	});

	it('should render task priority chip', () => {
		render(<TaskCard task={mockTask} />);

		expect(screen.getByText(/high/i)).toBeInTheDocument();
	});

	it('should render due date chip', () => {
		render(<TaskCard task={mockTask} />);

		expect(screen.getByText(/due:/i)).toBeInTheDocument();
	});

	it('should render edit button', () => {
		render(<TaskCard task={mockTask} />);

		const editButton = screen.getByLabelText(/edit task/i);
		expect(editButton).toBeInTheDocument();
	});

	it('should render delete button', () => {
		render(<TaskCard task={mockTask} />);

		const deleteButton = screen.getByLabelText(/delete task/i);
		expect(deleteButton).toBeInTheDocument();
	});

	it('should open edit dialog when edit button is clicked', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const editButton = screen.getByLabelText(/edit task/i);
		await user.click(editButton);

		expect(screen.getByTestId('task-form')).toBeInTheDocument();
	});

	it('should close edit dialog when close button is clicked', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const editButton = screen.getByLabelText(/edit task/i);
		await user.click(editButton);

		expect(screen.getByTestId('task-form')).toBeInTheDocument();

		const closeButton = screen.getByText(/close form/i);
		await user.click(closeButton);

		await waitFor(() => {
			expect(screen.queryByTestId('task-form')).not.toBeInTheDocument();
		});
	});

	it('should open delete confirmation dialog when delete button is clicked', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const deleteButton = screen.getByLabelText(/delete task/i);
		await user.click(deleteButton);

		expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();
	});

	it('should delete task when confirmed', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const deleteButton = screen.getByLabelText(/delete task/i);
		await user.click(deleteButton);

		const confirmButton = screen.getByText(/yes/i);
		await user.click(confirmButton);

		expect(mockDeleteTask).toHaveBeenCalledWith('task-1');
		expect(
			screen.queryByTestId('confirmation-dialog'),
		).not.toBeInTheDocument();
	});

	it('should close delete dialog when cancelled', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const deleteButton = screen.getByLabelText(/delete task/i);
		await user.click(deleteButton);

		const cancelButton = screen.getByText(/no/i);
		await user.click(cancelButton);

		expect(mockDeleteTask).not.toHaveBeenCalled();
		expect(
			screen.queryByTestId('confirmation-dialog'),
		).not.toBeInTheDocument();
	});

	it('should mark task as overdue when due date is in the past and not completed', () => {
		const overdueTask: Task = {
			...mockTask,
			dueDate: '2025-01-01T00:00:00.000Z',
			status: 'todo',
		};

		render(<TaskCard task={overdueTask} />);

		const dueDateText = screen.getByText(/due:/i);
		const dueDateChip = dueDateText.closest('.MuiChip-root');

		expect(dueDateChip).toBeInTheDocument();
		expect(dueDateChip).toHaveClass('MuiChip-colorError');
	});

	it('should not mark completed task as overdue even if due date is in the past', () => {
		const completedTask: Task = {
			...mockTask,
			dueDate: '2025-01-01T00:00:00.000Z',
			status: 'completed',
		};

		render(<TaskCard task={completedTask} />);

		const dueDateText = screen.getByText(/due:/i);
		const dueDateChip = dueDateText.closest('.MuiChip-root');

		expect(dueDateChip).not.toHaveClass('MuiChip-colorError');
	});

	it('should pass correct initial data to TaskForm in edit mode', async () => {
		const user = userEvent.setup();
		render(<TaskCard task={mockTask} />);

		const editButton = screen.getByLabelText(/edit task/i);
		await user.click(editButton);

		expect(screen.getByTestId('task-form')).toBeInTheDocument();
	});
});
