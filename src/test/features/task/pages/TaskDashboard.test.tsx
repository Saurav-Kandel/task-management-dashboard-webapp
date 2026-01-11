import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { TaskDashboard } from 'src/features/task/pages/TaskDashboard';
import { useTaskStore } from 'src/features/task/store/taskStore';

// Mock TaskForm component
vi.mock('src/features/task/components/TaskForm', () => ({
	TaskForm: ({ onClose }: { onClose: () => void }) => (
		<div data-testid='task-form'>
			<button onClick={onClose}>Close Form</button>
		</div>
	),
}));

// Mock TaskList component
vi.mock('src/features/task/components/TaskList', () => ({
	TaskList: () => <div data-testid='task-list'>Task List</div>,
}));

// Mock useTaskStore
vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
}));

describe('TaskDashboard', () => {
	const mockLoadTasks = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useTaskStore).mockImplementation((selector) => {
			if (selector) {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				return selector({ loadTasks: mockLoadTasks } as any);
			}
			return { loadTasks: mockLoadTasks };
		});
	});

	it('should render the dashboard title', () => {
		render(<TaskDashboard />);

		expect(
			screen.getByRole('heading', { name: /task management dashboard/i }),
		).toBeInTheDocument();
	});

	it('should render Add New Task button initially', () => {
		render(<TaskDashboard />);

		expect(
			screen.getByRole('button', { name: /add new task/i }),
		).toBeInTheDocument();
	});

	it('should call loadTasks on mount', () => {
		render(<TaskDashboard />);

		expect(mockLoadTasks).toHaveBeenCalledTimes(1);
	});

	it('should show TaskForm and hide Add New Task button when Add New Task button is clicked', async () => {
		const user = userEvent.setup();
		render(<TaskDashboard />);

		const addButton = screen.getByRole('button', { name: /add new task/i });
		await user.click(addButton);

		expect(screen.getByTestId('task-form')).toBeInTheDocument();
		expect(addButton).not.toBeInTheDocument();
	});

	it('should hide TaskForm and show Add New Task button when form is closed', async () => {
		const user = userEvent.setup();
		render(<TaskDashboard />);

		const addButton = screen.getByRole('button', { name: /add new task/i });
		await user.click(addButton);

		expect(screen.getByTestId('task-form')).toBeInTheDocument();

		const closeButton = screen.getByRole('button', { name: /close form/i });
		await user.click(closeButton);

		expect(screen.queryByTestId('task-form')).not.toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: /add new task/i }),
		).toBeInTheDocument();
	});

	it('should render TaskList component', () => {
		render(<TaskDashboard />);

		expect(screen.getByTestId('task-list')).toBeInTheDocument();
	});

	it('should render TaskList even when form is open', async () => {
		const user = userEvent.setup();
		render(<TaskDashboard />);

		const addButton = screen.getByRole('button', { name: /add new task/i });
		await user.click(addButton);

		expect(screen.getByTestId('task-list')).toBeInTheDocument();
		expect(screen.getByTestId('task-form')).toBeInTheDocument();
	});
});
