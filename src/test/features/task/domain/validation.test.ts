import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { TaskCreateValidationSchema } from 'src/features/task/domain/validation';

// Helper to get a date string in ISO 8601 format
const getDateString = (daysDelta: number): string => {
	const date = new Date();
	date.setDate(date.getDate() + daysDelta);
	date.setHours(0, 0, 0, 0);
	return date.toISOString();
};

describe('TaskCreateValidationSchema', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	describe('title validation', () => {
		it('should pass with valid title', async () => {
			const validData = {
				title: 'Valid Task Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(validData),
			).resolves.toBeDefined();
		});

		it('should fail when title is missing', async () => {
			const invalidData = {
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Title is required');
		});

		it('should fail when title is empty string', async () => {
			const invalidData = {
				title: '',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Title is required');
		});

		it('should trim whitespace from title', async () => {
			const data = {
				title: '  Trimmed Title  ',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			const result = await TaskCreateValidationSchema.validate(data);
			expect(result.title).toBe('Trimmed Title');
		});
	});

	describe('description validation', () => {
		it('should pass with valid description', async () => {
			const validData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(validData),
			).resolves.toBeDefined();
		});

		it('should fail when description is missing', async () => {
			const invalidData = {
				title: 'Valid Title',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Description is required');
		});

		it('should fail when description is empty string', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: '',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Description is required');
		});

		it('should trim whitespace from description', async () => {
			const data = {
				title: 'Valid Title',
				description: '  Trimmed Description  ',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			const result = await TaskCreateValidationSchema.validate(data);
			expect(result.description).toBe('Trimmed Description');
		});
	});

	describe('dueDate validation', () => {
		it('should pass with today date', async () => {
			const validData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(0),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(validData),
			).resolves.toBeDefined();
		});

		it('should pass with valid future date', async () => {
			const validData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(validData),
			).resolves.toBeDefined();
		});

		it('should fail when dueDate is missing', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Due date is required');
		});

		it('should fail when dueDate is empty string', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: '',
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Due date is required');
		});

		it('should fail when dueDate is in the past', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(-1),
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Due date must be today or later');
		});

		it('should fail when dueDate is invalid date string', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: 'invalid-date',
				status: 'todo',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Due date must be today or later');
		});
	});

	describe('status validation', () => {
		it('should pass with valid statuses', async () => {
			const validStatuses = ['todo', 'in-progress', 'completed'];
			for (const status of validStatuses) {
				const validData = {
					title: 'Valid Title',
					description: 'Valid description',
					dueDate: getDateString(7),
					status: status,
					priority: 'low',
				};
				await expect(
					TaskCreateValidationSchema.validate(validData),
				).resolves.toBeDefined();
			}
		});

		it('should fail when status is missing', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Status is required');
		});

		it('should fail with invalid status', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'invalid-status',
				priority: 'low',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Invalid status');
		});
	});

	describe('priority validation', () => {
		it('should pass with valid priorities', async () => {
			const validPriorities = ['low', 'medium', 'high', 'critical'];
			for (const priority of validPriorities) {
				const validData = {
					title: 'Valid Title',
					description: 'Valid description',
					dueDate: getDateString(7),
					status: 'todo',
					priority: priority,
				};

				await expect(
					TaskCreateValidationSchema.validate(validData),
				).resolves.toBeDefined();
			}
		});

		it('should fail when priority is missing', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Priority is required');
		});

		it('should fail with invalid priority', async () => {
			const invalidData = {
				title: 'Valid Title',
				description: 'Valid description',
				dueDate: getDateString(7),
				status: 'todo',
				priority: 'invalid-priority',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow('Invalid priority');
		});
	});

	describe('complete form validation', () => {
		it('should pass with all valid fields', async () => {
			const validData = {
				title: 'Complete Task',
				description: 'Complete description',
				dueDate: getDateString(15),
				status: 'in-progress',
				priority: 'high',
			};

			const result = await TaskCreateValidationSchema.validate(validData);
			expect(result).toEqual(validData);
		});

		it('should fail with multiple invalid fields', async () => {
			const invalidData = {
				title: '',
				description: '',
				dueDate: getDateString(-5),
				status: 'invalid',
				priority: 'invalid',
			};

			await expect(
				TaskCreateValidationSchema.validate(invalidData),
			).rejects.toThrow();
		});
	});
});
