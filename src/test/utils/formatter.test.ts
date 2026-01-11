import { describe, it, expect } from 'vitest';

import { kebabToTitleCase, formatDate } from 'src/utils/formatter';

describe('kebabToTitleCase', () => {
	it('should convert single word kebab-case to title case', () => {
		expect(kebabToTitleCase('todo')).toBe('Todo');
		expect(kebabToTitleCase('completed')).toBe('Completed');
	});

	it('should convert multi-word kebab-case to title case', () => {
		expect(kebabToTitleCase('in-progress')).toBe('In Progress');
		expect(kebabToTitleCase('task-management')).toBe('Task Management');
		expect(kebabToTitleCase('very-long-kebab-case-string')).toBe(
			'Very Long Kebab Case String',
		);
	});

	it('should handle empty string', () => {
		expect(kebabToTitleCase('')).toBe('');
	});

	it('should handle mixed case input', () => {
		expect(kebabToTitleCase('MiXeD-cAsE')).toBe('Mixed Case');
	});

	it('should handle single character', () => {
		expect(kebabToTitleCase('a')).toBe('A');
	});

	it('should handle multiple consecutive dashes', () => {
		expect(kebabToTitleCase('test--case')).toBe('Test  Case');
	});

	it('should handle leading and trailing dashes', () => {
		expect(kebabToTitleCase('-test-')).toBe(' Test ');
	});
});

describe('formatDate', () => {
	it('should format valid ISO date string correctly', () => {
		const date = new Date('2024-01-15T10:30:00Z');
		const isoString = date.toISOString();
		const formatted = formatDate(isoString);

		expect(formatted).toMatch(/Jan/);
		expect(formatted).toMatch(/15/);
		expect(formatted).toMatch(/2024/);
	});

	it('should format date with different months', () => {
		const dates = [
			{ input: '2024-01-15', month: 'Jan' },
			{ input: '2024-06-20', month: 'Jun' },
			{ input: '2024-12-25', month: 'Dec' },
		];

		dates.forEach(({ input, month }) => {
			const formatted = formatDate(new Date(input).toISOString());
			expect(formatted).toContain(month);
		});
	});

	it('should handle leap year dates', () => {
		const leapDate = new Date('2024-02-29').toISOString();
		const formatted = formatDate(leapDate);
		expect(formatted).toContain('Feb');
		expect(formatted).toContain('29');
	});

	it('should handle year boundaries', () => {
		const newYear = new Date('2024-01-01').toISOString();
		const endYear = new Date('2024-12-31').toISOString();

		expect(formatDate(newYear)).toContain('Jan 1');
		expect(formatDate(endYear)).toContain('Dec 31');
	});

	it('should format dates in different years', () => {
		const date2023 = new Date('2023-06-15').toISOString();
		const date2025 = new Date('2025-06-15').toISOString();

		expect(formatDate(date2023)).toContain('2023');
		expect(formatDate(date2025)).toContain('2025');
	});

	it('should handle date string with time component', () => {
		const dateWithTime = '2024-03-15T14:30:00.000Z';
		const formatted = formatDate(dateWithTime);

		expect(formatted).toContain('Mar');
		expect(formatted).toContain('15');
		expect(formatted).toContain('2024');
	});

	it('should return "Invalid Date" for invalid date string', () => {
		const result = formatDate('invalid-date');
		expect(result).toBe('Invalid Date');
	});

	it('should return "Invalid Date" for empty string', () => {
		const result = formatDate('');
		expect(result).toBe('Invalid Date');
	});

	it('should handle date at midnight', () => {
		const midnight = new Date('2024-06-15T00:00:00Z').toISOString();
		const formatted = formatDate(midnight);

		expect(formatted).toContain('Jun');
		expect(formatted).toContain('15');
	});
});
