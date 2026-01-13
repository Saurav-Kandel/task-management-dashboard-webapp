import { describe, it, expect, beforeEach, vi } from 'vitest';

import { STORAGE_KEYS } from 'src/constants/task';
import type { Task, TaskFormData } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { localStorage } from 'src/utils/storage';

// Mock localStorage
vi.mock('src/utils/storage', () => ({
	localStorage: {
		get: vi.fn(),
		set: vi.fn(),
	},
}));

// Mock generateTaskId
vi.mock('src/utils/task', () => ({
	generateTaskId: vi.fn(() => 'test-task-id-123'),
}));

describe('useTaskStore', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		const store = useTaskStore.getState();
		store.tasks = [];
	});

	describe('loadTasks', () => {
		it('should load tasks from localStorage', () => {
			const mockTasks: Task[] = [
				{
					id: 'task-1',
					title: 'Test Task 1',
					description: 'Description 1',
					status: 'todo',
					priority: 'high',
					dueDate: '2026-01-20',
					createdAt: '2026-01-15T10:00:00Z',
					updatedAt: '2026-01-15T10:00:00Z',
				},
				{
					id: 'task-2',
					title: 'Test Task 2',
					description: 'Description 2',
					status: 'completed',
					priority: 'low',
					dueDate: '2026-01-25',
					createdAt: '2026-01-16T10:00:00Z',
					updatedAt: '2026-01-16T10:00:00Z',
				},
			];

			vi.mocked(localStorage.get).mockReturnValue(mockTasks);

			const store = useTaskStore.getState();
			store.loadTasks();

			expect(localStorage.get).toHaveBeenCalledWith(STORAGE_KEYS.TASKS);
			expect(useTaskStore.getState().tasks).toEqual(mockTasks);
		});

		it('should get empty array from localStorage when no tasks', () => {
			vi.mocked(localStorage.get).mockReturnValue(null);

			const store = useTaskStore.getState();
			store.loadTasks();

			expect(localStorage.get).toHaveBeenCalledWith(STORAGE_KEYS.TASKS);
			expect(useTaskStore.getState().tasks).toEqual([]);
		});
	});

	describe('addTask', () => {
		it('should add a new task to the store', () => {
			const formData: TaskFormData = {
				title: 'New Task',
				description: 'Task description',
				dueDate: '2026-01-30',
				status: 'todo',
				priority: 'medium',
			};

			const store = useTaskStore.getState();
			store.addTask(formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(1);
			expect(tasks[0]).toMatchObject({
				title: formData.title,
				description: formData.description,
				dueDate: formData.dueDate,
				status: formData.status,
				priority: formData.priority,
			});
			expect(tasks[0].id).toBe('test-task-id-123');
			expect(tasks[0].createdAt).toBeDefined();
			expect(tasks[0].updatedAt).toBeDefined();
			expect(localStorage.set).toHaveBeenCalledWith(
				STORAGE_KEYS.TASKS,
				tasks,
			);
		});

		it('should add task to existing tasks', () => {
			const existingTask: Task = {
				id: 'existing-task',
				title: 'Existing Task',
				description: 'Existing description',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [existingTask];

			const formData: TaskFormData = {
				title: 'New Task',
				description: 'Task description',
				dueDate: '2026-01-30',
				status: 'in-progress',
				priority: 'high',
			};

			store.addTask(formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(2);
			expect(tasks[0]).toEqual(existingTask);
			expect(tasks[1].title).toBe('New Task');
		});

		it('should set createdAt and updatedAt to current ISO string', () => {
			const mockDate = new Date('2026-01-20T12:00:00Z');
			vi.useFakeTimers();
			vi.setSystemTime(mockDate);

			const formData: TaskFormData = {
				title: 'New Task',
				description: 'Task description',
				dueDate: '2026-01-30',
				status: 'todo',
				priority: 'medium',
			};

			const store = useTaskStore.getState();
			store.addTask(formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks[0].createdAt).toBe(mockDate.toISOString());
			expect(tasks[0].updatedAt).toBe(mockDate.toISOString());

			vi.useRealTimers();
		});
	});

	describe('updateTask', () => {
		it('should update an existing task', () => {
			const existingTask: Task = {
				id: 'task-1',
				title: 'Original Title',
				description: 'Original Description',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [existingTask];

			const formData: TaskFormData = {
				title: 'Updated Title',
				description: 'Updated Description',
				dueDate: '2026-02-01',
				status: 'completed',
				priority: 'high',
			};

			store.updateTask('task-1', formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(1);
			expect(tasks[0]).toMatchObject({
				id: 'task-1',
				title: 'Updated Title',
				description: 'Updated Description',
				dueDate: '2026-02-01',
				status: 'completed',
				priority: 'high',
				createdAt: '2026-01-15T10:00:00Z', // Should preserve original
			});
			expect(tasks[0].updatedAt).not.toBe('2026-01-15T10:00:00Z');
			expect(localStorage.set).toHaveBeenCalledWith(
				STORAGE_KEYS.TASKS,
				tasks,
			);
		});

		it('should not update task if id does not exist', () => {
			const existingTask: Task = {
				id: 'task-1',
				title: 'Original Title',
				description: 'Original Description',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [existingTask];

			const formData: TaskFormData = {
				title: 'Updated Title',
				description: 'Updated Description',
				dueDate: '2026-02-01',
				status: 'completed',
				priority: 'high',
			};

			store.updateTask('non-existent-id', formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(1);
			expect(tasks[0]).toEqual(existingTask);
		});

		it('should update only the specified task when multiple tasks exist', () => {
			const task1: Task = {
				id: 'task-1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const task2: Task = {
				id: 'task-2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'in-progress',
				priority: 'medium',
				dueDate: '2026-01-25',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [task1, task2];

			const formData: TaskFormData = {
				title: 'Updated Task 1',
				description: 'Updated Description 1',
				dueDate: '2026-02-01',
				status: 'completed',
				priority: 'high',
			};

			store.updateTask('task-1', formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(2);
			expect(tasks[0].title).toBe('Updated Task 1');
			expect(tasks[1]).toEqual(task2);
		});

		it('should update updatedAt timestamp', () => {
			const mockDate = new Date('2026-01-20T12:00:00Z');
			vi.useFakeTimers();
			vi.setSystemTime(mockDate);

			const existingTask: Task = {
				id: 'task-1',
				title: 'Original Title',
				description: 'Original Description',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [existingTask];

			const formData: TaskFormData = {
				title: 'Updated Title',
				description: 'Updated Description',
				dueDate: '2026-02-01',
				status: 'completed',
				priority: 'high',
			};

			store.updateTask('task-1', formData);

			const tasks = useTaskStore.getState().tasks;
			expect(tasks[0].updatedAt).toBe(mockDate.toISOString());

			vi.useRealTimers();
		});
	});

	describe('deleteTask', () => {
		it('should delete a task by id', () => {
			const task1: Task = {
				id: 'task-1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const task2: Task = {
				id: 'task-2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'in-progress',
				priority: 'medium',
				dueDate: '2026-01-25',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [task1, task2];

			store.deleteTask('task-1');

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(1);
			expect(tasks[0]).toEqual(task2);
			expect(localStorage.set).toHaveBeenCalledWith(
				STORAGE_KEYS.TASKS,
				tasks,
			);
		});

		it('should not delete anything if id does not exist', () => {
			const task1: Task = {
				id: 'task-1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [task1];

			store.deleteTask('non-existent-id');

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(1);
			expect(tasks[0]).toEqual(task1);
		});

		it('should handle deleting from empty array', () => {
			const store = useTaskStore.getState();
			store.tasks = [];

			store.deleteTask('any-id');

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(0);
		});
	});

	describe('deleteAllTasks', () => {
		it('should delete all tasks from the store', () => {
			const task1: Task = {
				id: 'task-1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo',
				priority: 'low',
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			};

			const task2: Task = {
				id: 'task-2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'in-progress',
				priority: 'medium',
				dueDate: '2026-01-25',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			};

			const store = useTaskStore.getState();
			store.tasks = [task1, task2];

			store.deleteAllTasks();

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(0);
			expect(localStorage.set).toHaveBeenCalledWith(
				STORAGE_KEYS.TASKS,
				[],
			);
		});

		it('should handle deleting all tasks when store is already empty', () => {
			const store = useTaskStore.getState();
			store.tasks = [];

			store.deleteAllTasks();

			const tasks = useTaskStore.getState().tasks;
			expect(tasks).toHaveLength(0);
			expect(localStorage.set).toHaveBeenCalledWith(
				STORAGE_KEYS.TASKS,
				[],
			);
		});
	});
});
