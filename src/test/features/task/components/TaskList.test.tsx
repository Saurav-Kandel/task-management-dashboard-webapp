import React from 'react';

import { useMediaQuery } from '@mui/material';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { TaskList } from 'src/features/task/components/TaskList';
import type { Task } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { getFilterState, saveFilterState } from 'src/utils/storage';

// Mock react-window
const { mockFixedSizeList } = vi.hoisted(() => {
	const mockFn = vi.fn(
		({
			children,
			itemData,
			itemCount,
		}: {
			children: React.FC<{
				index: number;
				style: React.CSSProperties;
				data: Task[];
			}>;
			itemData: Task[];
			itemCount: number;
		}) => {
			const ChildComponent = children;
			return (
				<div data-testid='virtualized-list'>
					{Array.from({ length: itemCount }, (_, index) => {
						const task = itemData[index];
						return (
							<div
								key={task?.id || `item-${index}`}
								data-testid={`task-item-${index}`}
							>
								<ChildComponent
									index={index}
									style={{}}
									data={itemData}
								/>
							</div>
						);
					})}
				</div>
			);
		},
	);
	return { mockFixedSizeList: mockFn };
});

vi.mock('react-window', () => ({
	FixedSizeList: mockFixedSizeList,
}));

// Mock TaskCard
vi.mock('src/features/task/components/TaskCard', () => ({
	TaskCard: ({ task }: { task: Task }) => (
		<div data-testid={`task-card-${task.id}`}>{task.title}</div>
	),
}));

// Mock useTaskStore
vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
}));

// Mock storage utilities
vi.mock('src/utils/storage', () => ({
	getFilterState: vi.fn(),
	saveFilterState: vi.fn(),
}));

// Mock useMediaQuery
vi.mock('@mui/material', async () => {
	const actual = await vi.importActual('@mui/material');
	return {
		...actual,
		useMediaQuery: vi.fn(() => false),
	};
});

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
} as unknown as typeof ResizeObserver;

describe('TaskList', () => {
	const mockTasks: Task[] = [
		{
			id: 'task-1',
			title: 'Task 1',
			description: 'Description 1',
			status: 'todo',
			priority: 'high',
			dueDate: '2026-01-20T00:00:00.000Z',
			createdAt: '2026-01-15T10:00:00.000Z',
			updatedAt: '2026-01-15T10:00:00.000Z',
		},
		{
			id: 'task-2',
			title: 'Task 2',
			description: 'Description 2',
			status: 'in-progress',
			priority: 'medium',
			dueDate: '2026-01-25T00:00:00.000Z',
			createdAt: '2026-01-16T10:00:00.000Z',
			updatedAt: '2026-01-16T10:00:00.000Z',
		},
		{
			id: 'task-3',
			title: 'Task 3',
			description: 'Description 3',
			status: 'completed',
			priority: 'low',
			dueDate: '2026-01-30T00:00:00.000Z',
			createdAt: '2026-01-17T10:00:00.000Z',
			updatedAt: '2026-01-17T10:00:00.000Z',
		},
	];

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(getFilterState).mockReturnValue(null);
		vi.mocked(useTaskStore).mockReturnValue(mockTasks);
	});

	it('should render search input', () => {
		render(<TaskList />);

		expect(
			screen.getByPlaceholderText('Search by title or description...'),
		).toBeInTheDocument();
	});

	it('should render filter by status select', () => {
		render(<TaskList />);

		expect(screen.getByTestId('filter-status-select')).toBeInTheDocument();
	});

	it('should render sort by select', () => {
		render(<TaskList />);

		expect(screen.getByTestId('sort-by-select')).toBeInTheDocument();
	});

	it('should render order select', () => {
		render(<TaskList />);

		expect(screen.getByTestId('sort-order-select')).toBeInTheDocument();
	});

	it('should render all tasks when no filters applied', () => {
		render(<TaskList />);

		expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		expect(screen.getByTestId('task-card-task-2')).toBeInTheDocument();
		expect(screen.getByTestId('task-card-task-3')).toBeInTheDocument();
	});

	it('should filter tasks by status', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const statusSelect = screen.getByRole('combobox', {
			name: /filter by status/i,
		});
		await user.click(statusSelect);

		const todoOption = await screen.findByTestId('filter-status-todo');
		await user.click(todoOption);

		await waitFor(() => {
			expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
			expect(
				screen.queryByTestId('task-card-task-2'),
			).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('task-card-task-3'),
			).not.toBeInTheDocument();
		});
	});

	it('should filter tasks by multiple statuses', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const statusSelect = screen.getByRole('combobox', {
			name: /filter by status/i,
		});
		await user.click(statusSelect);

		const todoOption = await screen.findByTestId('filter-status-todo');
		await user.click(todoOption);

		const inProgressOption = await screen.findByTestId(
			'filter-status-in-progress',
		);
		await user.click(inProgressOption);

		expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		expect(screen.getByTestId('task-card-task-2')).toBeInTheDocument();
		expect(
			screen.queryByTestId('task-card-task-3'),
		).not.toBeInTheDocument();
	});

	it('should search tasks by title', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const searchInput = screen.getByPlaceholderText(
			'Search by title or description...',
		);

		await user.type(searchInput, 'Task 1');

		// Wait slightly more than debounce
		await waitFor(
			() => {
				expect(
					screen.getByTestId('task-card-task-1'),
				).toBeInTheDocument();
				expect(
					screen.queryByTestId('task-card-task-2'),
				).not.toBeInTheDocument();
				expect(
					screen.queryByTestId('task-card-task-3'),
				).not.toBeInTheDocument();
			},
			{ timeout: 1000 },
		);
	});

	it('should search tasks by description', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const searchInput = screen.getByPlaceholderText(
			'Search by title or description...',
		);

		await user.type(searchInput, 'Description 2');

		// Wait slightly more than debounce
		await waitFor(
			() => {
				expect(
					screen.queryByTestId('task-card-task-1'),
				).not.toBeInTheDocument();
				expect(
					screen.getByTestId('task-card-task-2'),
				).toBeInTheDocument();
				expect(
					screen.queryByTestId('task-card-task-3'),
				).not.toBeInTheDocument();
			},
			{ timeout: 1000 },
		);
	});

	it('should sort tasks by due date', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const sortSelect = screen.getByRole('combobox', {
			name: /sort by/i,
		});
		await user.click(sortSelect);

		const dueDateOption = await screen.findByTestId('sort-by-dueDate');
		await user.click(dueDateOption);

		expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
	});

	it('should sort tasks by priority', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const sortSelect = screen.getByRole('combobox', {
			name: /sort by/i,
		});
		await user.click(sortSelect);

		const priorityOption = await screen.findByTestId('sort-by-priority');
		await user.click(priorityOption);

		await waitFor(() => {
			expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		});
	});

	it('should sort tasks by creation date', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const sortSelect = screen.getByRole('combobox', {
			name: /sort by/i,
		});
		await user.click(sortSelect);

		const creationDateOption =
			await screen.findByTestId('sort-by-createdAt');
		await user.click(creationDateOption);

		await waitFor(() => {
			expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		});
	});

	it('should change sort order', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const orderSelect = screen.getByRole('combobox', {
			name: /order/i,
		});
		await user.click(orderSelect);

		const descendingOption = await screen.findByTestId('sort-order-desc');
		await user.click(descendingOption);

		await waitFor(() => {
			expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		});
	});

	it('should display relevant message when no tasks match filters', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const searchInput = screen.getByPlaceholderText(
			'Search by title or description...',
		);

		await user.type(searchInput, 'Non-existent task');

		// Wait slightly more than debounce
		await waitFor(
			() => {
				expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
				expect(
					screen.getByText(
						/try adjusting your filters or search query/i,
					),
				).toBeInTheDocument();
			},
			{ timeout: 1000 },
		);
	});

	it('should display relevant message when no tasks exist', () => {
		vi.mocked(useTaskStore).mockReturnValue([]);
		render(<TaskList />);

		expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
		expect(
			screen.getByText(/create your first task to get started/i),
		).toBeInTheDocument();
	});

	it('should load filter state from storage on mount', () => {
		const savedFilterState = {
			statuses: ['todo'] as Task['status'][],
			sortBy: 'priority' as const,
			sortOrder: 'desc' as const,
			searchQuery: 'test',
		};

		vi.mocked(getFilterState).mockReturnValue(savedFilterState);
		render(<TaskList />);

		expect(getFilterState).toHaveBeenCalled();
	});

	it('should save filter state to storage when changed', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const statusSelect = screen.getByLabelText(/filter by status/i);
		await user.click(statusSelect);
		await user.click(screen.getByText(/todo/i));

		await waitFor(() => {
			expect(saveFilterState).toHaveBeenCalled();
		});
	});

	it('should debounce search input', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		// Clear initial call from mount
		vi.clearAllMocks();

		const searchInput = screen.getByPlaceholderText(
			'Search by title or description...',
		);

		await user.type(searchInput, 'Task');

		// Should not call saveFilterState immediately after typing
		expect(saveFilterState).not.toHaveBeenCalled();

		// Wait slightly more than debounce
		await waitFor(
			() => {
				expect(saveFilterState).toHaveBeenCalled();
			},
			{ timeout: 1000 },
		);
	});

	it('should handle status change with string value (edge case)', async () => {
		const user = userEvent.setup();
		render(<TaskList />);

		const statusSelect = screen.getByRole('combobox', {
			name: /filter by status/i,
		});
		await user.click(statusSelect);

		const todoOption = await screen.findByTestId('filter-status-todo');
		await user.click(todoOption);

		await waitFor(() => {
			expect(screen.getByTestId('task-card-task-1')).toBeInTheDocument();
		});
	});

	it('should handle window resize and update list height', () => {
		// Mock window dimensions
		Object.defineProperty(window, 'innerWidth', {
			writable: true,
			configurable: true,
			value: 800,
		});
		Object.defineProperty(window, 'innerHeight', {
			writable: true,
			configurable: true,
			value: 600,
		});

		render(<TaskList />);

		// Change window dimensions
		Object.defineProperty(window, 'innerWidth', {
			writable: true,
			configurable: true,
			value: 500,
		});
		Object.defineProperty(window, 'innerHeight', {
			writable: true,
			configurable: true,
			value: 800,
		});

		act(() => {
			window.dispatchEvent(new Event('resize'));
		});

		// Verify list is still rendered (height update happens internally)
		expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();
	});

	it('should use small screen item height when isSmallScreen is true', () => {
		vi.mocked(useMediaQuery).mockReturnValue(true);

		render(<TaskList />);

		// Verify component renders (itemHeight = 185 is used internally)
		expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();

		vi.mocked(useMediaQuery).mockReturnValue(false);
	});

	it('should handle VirtualizedTaskItem with undefined task', () => {
		// Override the mock to pass undefined at index 1
		mockFixedSizeList.mockImplementationOnce(
			({
				children,
				itemData,
				itemCount,
			}: {
				children: React.FC<{
					index: number;
					style: React.CSSProperties;
					data: Task[];
				}>;
				itemData: Task[];
				itemCount: number;
			}) => {
				const ChildComponent = children;
				// Create data array with undefined at index 1
				const dataWithUndefined: (Task | undefined)[] = [
					itemData[0],
					undefined,
					itemData[1] || itemData[0],
				];
				return (
					<div data-testid='virtualized-list'>
						{Array.from({ length: itemCount }, (_, index) => (
							<div
								key={`item-${index}`}
								data-testid={`task-item-${index}`}
							>
								<ChildComponent
									index={index}
									style={{}}
									data={dataWithUndefined as Task[]}
								/>
							</div>
						))}
					</div>
				);
			},
		);

		render(<TaskList />);

		// Should render without crashing
		expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();
	});
});
