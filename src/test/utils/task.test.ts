import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import type {
	Task,
	TaskStatus,
	TaskPriority,
	SortOption,
} from 'src/features/task/domain/types';
import {
	generateTaskId,
	getDefaultDueDate,
	sortTasks,
	filterTasksByStatus,
	searchTasks,
} from 'src/utils/task';

describe('generateTaskId', () => {
	it('should generate a string', () => {
		const id = generateTaskId();
		expect(typeof id).toBe('string');
	});

	it('should start with "task-" prefix', () => {
		const id = generateTaskId();
		expect(id).toMatch(/^task-/);
	});

	it('should generate unique IDs', () => {
		const id1 = generateTaskId();
		// Small delay to ensure different timestamp
		vi.useFakeTimers();
		vi.advanceTimersByTime(1);
		const id2 = generateTaskId();
		vi.useRealTimers();

		expect(id1).not.toBe(id2);
	});

	it('should include timestamp and random string', () => {
		const id = generateTaskId();
		const parts = id.split('-');

		expect(parts.length).toBeGreaterThan(2);
		expect(parts[0]).toBe('task');
		expect(parts[1]).toMatch(/^\d+$/); // timestamp
	});

	it('should generate different IDs on multiple calls', () => {
		const ids = Array.from({ length: 10 }, () => generateTaskId());
		const uniqueIds = new Set(ids);

		expect(uniqueIds.size).toBe(10);
	});
});

describe('getDefaultDueDate', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2024-01-15T10:00:00Z'));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('should return date 7 days in the future by default', () => {
		const result = getDefaultDueDate();
		const resultDate = new Date(result);
		const baseDate = new Date('2024-01-15T10:00:00Z');
		const expectedDate = new Date(baseDate);
		expectedDate.setDate(expectedDate.getDate() + 7);
		expectedDate.setHours(0, 0, 0, 0);

		// Compare date components to avoid timezone issues
		expect(resultDate.getDate()).toBe(expectedDate.getDate());
		expect(resultDate.getMonth()).toBe(expectedDate.getMonth());
		expect(resultDate.getFullYear()).toBe(expectedDate.getFullYear());
		expect(resultDate.getHours()).toBe(0);
		expect(resultDate.getMinutes()).toBe(0);
	});

	it('should accept custom days parameter', () => {
		const result = getDefaultDueDate(14);
		const resultDate = new Date(result);
		const baseDate = new Date('2024-01-15T10:00:00Z');
		const expectedDate = new Date(baseDate);
		expectedDate.setDate(expectedDate.getDate() + 14);
		expectedDate.setHours(0, 0, 0, 0);

		expect(resultDate.getDate()).toBe(expectedDate.getDate());
		expect(resultDate.getMonth()).toBe(expectedDate.getMonth());
		expect(resultDate.getFullYear()).toBe(expectedDate.getFullYear());
	});

	it('should set time to midnight (00:00:00)', () => {
		const result = getDefaultDueDate(7);
		const date = new Date(result);

		expect(date.getHours()).toBe(0);
		expect(date.getMinutes()).toBe(0);
		expect(date.getSeconds()).toBe(0);
		expect(date.getMilliseconds()).toBe(0);
	});

	it('should return ISO 8601 format string', () => {
		const result = getDefaultDueDate();
		expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
	});

	it('should handle zero days', () => {
		const result = getDefaultDueDate(0);
		const resultDate = new Date(result);
		const baseDate = new Date('2024-01-15T10:00:00Z');
		const expectedDate = new Date(baseDate);
		expectedDate.setHours(0, 0, 0, 0);

		expect(resultDate.getDate()).toBe(expectedDate.getDate());
		expect(resultDate.getMonth()).toBe(expectedDate.getMonth());
		expect(resultDate.getFullYear()).toBe(expectedDate.getFullYear());
	});

	it('should handle negative days', () => {
		const result = getDefaultDueDate(-5);
		const resultDate = new Date(result);
		const baseDate = new Date('2024-01-15T10:00:00Z');
		const expectedDate = new Date(baseDate);
		expectedDate.setDate(expectedDate.getDate() - 5);
		expectedDate.setHours(0, 0, 0, 0);

		expect(resultDate.getDate()).toBe(expectedDate.getDate());
		expect(resultDate.getMonth()).toBe(expectedDate.getMonth());
		expect(resultDate.getFullYear()).toBe(expectedDate.getFullYear());
	});

	it('should handle large number of days', () => {
		const result = getDefaultDueDate(365);
		const resultDate = new Date(result);
		const baseDate = new Date('2024-01-15T10:00:00Z');
		const expectedDate = new Date(baseDate);
		expectedDate.setDate(expectedDate.getDate() + 365);
		expectedDate.setHours(0, 0, 0, 0);

		expect(resultDate.getDate()).toBe(expectedDate.getDate());
		expect(resultDate.getMonth()).toBe(expectedDate.getMonth());
		expect(resultDate.getFullYear()).toBe(expectedDate.getFullYear());
	});
});

describe('sortTasks', () => {
	const createTask = (
		id: string,
		dueDate: string,
		priority: TaskPriority,
		createdAt: string,
	): Task => ({
		id,
		title: `Task ${id}`,
		description: 'Description',
		status: 'todo',
		priority,
		dueDate,
		createdAt,
		updatedAt: createdAt,
	});

	describe('sort by dueDate', () => {
		it('should sort by dueDate ascending', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-20', 'low', '2024-01-01'),
				createTask('2', '2024-01-10', 'medium', '2024-01-01'),
				createTask('3', '2024-01-15', 'high', '2024-01-01'),
			];

			const sorted = sortTasks(tasks, 'dueDate', 'asc');

			expect(sorted[0].id).toBe('2');
			expect(sorted[1].id).toBe('3');
			expect(sorted[2].id).toBe('1');
		});

		it('should sort by dueDate descending', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-10', 'low', '2024-01-01'),
				createTask('2', '2024-01-20', 'medium', '2024-01-01'),
				createTask('3', '2024-01-15', 'high', '2024-01-01'),
			];

			const sorted = sortTasks(tasks, 'dueDate', 'desc');

			expect(sorted[0].id).toBe('2');
			expect(sorted[1].id).toBe('3');
			expect(sorted[2].id).toBe('1');
		});

		it('should handle same dueDate', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-15', 'low', '2024-01-01'),
				createTask('2', '2024-01-15', 'medium', '2024-01-01'),
			];

			const sorted = sortTasks(tasks, 'dueDate', 'asc');

			expect(sorted.length).toBe(2);
		});
	});

	describe('sort by priority', () => {
		it('should sort by priority ascending (low to critical)', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-15', 'critical', '2024-01-01'),
				createTask('2', '2024-01-15', 'low', '2024-01-01'),
				createTask('3', '2024-01-15', 'medium', '2024-01-01'),
				createTask('4', '2024-01-15', 'high', '2024-01-01'),
			];

			const sorted = sortTasks(tasks, 'priority', 'asc');

			expect(sorted[0].priority).toBe('low');
			expect(sorted[1].priority).toBe('medium');
			expect(sorted[2].priority).toBe('high');
			expect(sorted[3].priority).toBe('critical');
		});

		it('should sort by priority descending (critical to low)', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-15', 'low', '2024-01-01'),
				createTask('2', '2024-01-15', 'critical', '2024-01-01'),
				createTask('3', '2024-01-15', 'medium', '2024-01-01'),
			];

			const sorted = sortTasks(tasks, 'priority', 'desc');

			expect(sorted[0].priority).toBe('critical');
			expect(sorted[1].priority).toBe('medium');
			expect(sorted[2].priority).toBe('low');
		});
	});

	describe('sort by createdAt', () => {
		it('should sort by createdAt ascending (oldest first)', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-15', 'low', '2024-01-20'),
				createTask('2', '2024-01-15', 'low', '2024-01-10'),
				createTask('3', '2024-01-15', 'low', '2024-01-15'),
			];

			const sorted = sortTasks(tasks, 'createdAt', 'asc');

			expect(sorted[0].id).toBe('2');
			expect(sorted[1].id).toBe('3');
			expect(sorted[2].id).toBe('1');
		});

		it('should sort by createdAt descending (newest first)', () => {
			const tasks: Task[] = [
				createTask('1', '2024-01-15', 'low', '2024-01-10'),
				createTask('2', '2024-01-15', 'low', '2024-01-20'),
				createTask('3', '2024-01-15', 'low', '2024-01-15'),
			];

			const sorted = sortTasks(tasks, 'createdAt', 'desc');

			expect(sorted[0].id).toBe('2');
			expect(sorted[1].id).toBe('3');
			expect(sorted[2].id).toBe('1');
		});
	});

	it('should return original array for invalid sortBy', () => {
		const tasks: Task[] = [
			createTask('1', '2024-01-15', 'low', '2024-01-01'),
		];

		const sorted = sortTasks(tasks, 'invalid' as SortOption, 'asc');

		expect(sorted).toEqual(tasks);
	});

	it('should handle empty array', () => {
		const sorted = sortTasks([], 'dueDate', 'asc');
		expect(sorted).toEqual([]);
	});

	it('should handle single item array', () => {
		const tasks: Task[] = [
			createTask('1', '2024-01-15', 'low', '2024-01-01'),
		];

		const sorted = sortTasks(tasks, 'dueDate', 'asc');

		expect(sorted).toEqual(tasks);
	});

	it('should not mutate original array', () => {
		const tasks: Task[] = [
			createTask('1', '2024-01-20', 'low', '2024-01-01'),
			createTask('2', '2024-01-10', 'low', '2024-01-01'),
		];

		const originalOrder = tasks.map((t) => t.id);
		sortTasks(tasks, 'dueDate', 'asc');

		expect(tasks.map((t) => t.id)).toEqual(originalOrder);
	});
});

describe('filterTasksByStatus', () => {
	const createTask = (id: string, status: TaskStatus): Task => ({
		id,
		title: `Task ${id}`,
		description: 'Description',
		status,
		priority: 'low',
		dueDate: '2024-01-15',
		createdAt: '2024-01-01',
		updatedAt: '2024-01-01',
	});

	it('should filter by single status', () => {
		const tasks: Task[] = [
			createTask('1', 'todo'),
			createTask('2', 'in-progress'),
			createTask('3', 'completed'),
			createTask('4', 'todo'),
		];

		const filtered = filterTasksByStatus(tasks, ['todo']);

		expect(filtered.length).toBe(2);
		expect(filtered.every((task) => task.status === 'todo')).toBe(true);
	});

	it('should filter by multiple statuses', () => {
		const tasks: Task[] = [
			createTask('1', 'todo'),
			createTask('2', 'in-progress'),
			createTask('3', 'completed'),
			createTask('4', 'todo'),
		];

		const filtered = filterTasksByStatus(tasks, ['todo', 'in-progress']);

		expect(filtered.length).toBe(3);
		expect(
			filtered.every(
				(task) =>
					task.status === 'todo' || task.status === 'in-progress',
			),
		).toBe(true);
	});

	it('should return all tasks when statuses array is empty', () => {
		const tasks: Task[] = [
			createTask('1', 'todo'),
			createTask('2', 'in-progress'),
			createTask('3', 'completed'),
		];

		const filtered = filterTasksByStatus(tasks, []);

		expect(filtered).toEqual(tasks);
	});

	it('should return empty array when no tasks match', () => {
		const tasks: Task[] = [
			createTask('1', 'todo'),
			createTask('2', 'in-progress'),
		];

		const filtered = filterTasksByStatus(tasks, ['completed']);

		expect(filtered).toEqual([]);
	});

	it('should handle empty tasks array', () => {
		const filtered = filterTasksByStatus([], ['todo']);
		expect(filtered).toEqual([]);
	});

	it('should handle all statuses', () => {
		const tasks: Task[] = [
			createTask('1', 'todo'),
			createTask('2', 'in-progress'),
			createTask('3', 'completed'),
		];

		const filtered = filterTasksByStatus(tasks, [
			'todo',
			'in-progress',
			'completed',
		]);

		expect(filtered.length).toBe(3);
	});
});

describe('searchTasks', () => {
	const createTask = (
		id: string,
		title: string,
		description: string,
	): Task => ({
		id,
		title,
		description,
		status: 'todo',
		priority: 'low',
		dueDate: '2024-01-15',
		createdAt: '2024-01-01',
		updatedAt: '2024-01-01',
	});

	it('should return all tasks when query is empty', () => {
		const tasks: Task[] = [
			createTask('1', 'Task One', 'Description one'),
			createTask('2', 'Task Two', 'Description two'),
		];

		const results = searchTasks(tasks, '');

		expect(results).toEqual(tasks);
	});

	it('should return all tasks when query is only whitespace', () => {
		const tasks: Task[] = [createTask('1', 'Task One', 'Description one')];

		const results = searchTasks(tasks, '   ');

		expect(results).toEqual(tasks);
	});

	it('should search by title (case insensitive)', () => {
		const tasks: Task[] = [
			createTask('1', 'Task One', 'Description'),
			createTask('2', 'Task Two', 'Description'),
			createTask('3', 'Another Task', 'Description'),
		];

		const results = searchTasks(tasks, 'one');

		expect(results.length).toBe(1);
		expect(results[0].id).toBe('1');
	});

	it('should search by title with different case', () => {
		const tasks: Task[] = [
			createTask('1', 'Task One', 'Description'),
			createTask('2', 'TASK TWO', 'Description'),
		];

		const results = searchTasks(tasks, 'TWO');

		expect(results.length).toBe(1);
		expect(results[0].id).toBe('2');
	});

	it('should search by description (case insensitive)', () => {
		const tasks: Task[] = [
			createTask('1', 'Task', 'Description one'),
			createTask('2', 'Task', 'Description two'),
		];

		const results = searchTasks(tasks, 'one');

		expect(results.length).toBe(1);
		expect(results[0].id).toBe('1');
	});

	it('should match tasks with query in either title or description', () => {
		const tasks: Task[] = [
			createTask('1', 'Task One', 'Some description'),
			createTask('2', 'Task', 'Description one'),
			createTask('3', 'Task', 'Other description'),
		];

		const results = searchTasks(tasks, 'one');

		expect(results.length).toBe(2);
		expect(results.map((r) => r.id)).toContain('1');
		expect(results.map((r) => r.id)).toContain('2');
	});

	it('should handle partial matches', () => {
		const tasks: Task[] = [
			createTask('1', 'Task Management', 'Description'),
			createTask('2', 'Task Manager', 'Description'),
			createTask('3', 'Other Task', 'Description'),
		];

		const results = searchTasks(tasks, 'manage');

		expect(results.length).toBe(2);
		expect(results.map((r) => r.id)).toContain('1');
		expect(results.map((r) => r.id)).toContain('2');
	});

	it('should return empty array when no matches found', () => {
		const tasks: Task[] = [
			createTask('1', 'Task One', 'Description'),
			createTask('2', 'Task Two', 'Description'),
		];

		const results = searchTasks(tasks, 'nonexistent');

		expect(results).toEqual([]);
	});

	it('should handle empty tasks array', () => {
		const results = searchTasks([], 'query');
		expect(results).toEqual([]);
	});

	it('should handle special characters in query', () => {
		const tasks: Task[] = [
			createTask('1', 'Task (Special)', 'Description'),
			createTask('2', 'Task', 'Description'),
		];

		const results = searchTasks(tasks, '(Special)');

		expect(results.length).toBe(1);
		expect(results[0].id).toBe('1');
	});

	it('should handle numbers in query', () => {
		const tasks: Task[] = [
			createTask('1', 'Task 123', 'Description'),
			createTask('2', 'Task', 'Description 456'),
		];

		const results = searchTasks(tasks, '123');

		expect(results.length).toBe(1);
		expect(results[0].id).toBe('1');
	});
});
