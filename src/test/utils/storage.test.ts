import { describe, it, expect, beforeEach, vi } from 'vitest';

import { STORAGE_KEYS } from 'src/constants/task';
import type { FilterState } from 'src/features/task/domain/types';
import {
	localStorage,
	sessionStorage,
	getFilterState,
	saveFilterState,
} from 'src/utils/storage';

// Mock window.localStorage and window.sessionStorage
const createMockStorage = () => {
	let store: Record<string, string> = {};

	return {
		getItem: (key: string): string | null => {
			return store[key] || null;
		},
		setItem: (key: string, value: string): void => {
			store[key] = value;
		},
		removeItem: (key: string): void => {
			delete store[key];
		},
		clear: (): void => {
			store = {};
		},
		get length(): number {
			return Object.keys(store).length;
		},
		key: (index: number): string | null => {
			const keys = Object.keys(store);
			return keys[index] || null;
		},
	};
};

describe('localStorage', () => {
	let mockStorage: ReturnType<typeof createMockStorage>;

	beforeEach(() => {
		mockStorage = createMockStorage();
		Object.defineProperty(window, 'localStorage', {
			value: mockStorage,
			writable: true,
		});
		mockStorage.clear();
	});

	describe('get', () => {
		it('should retrieve valid JSON data', () => {
			const data = { name: 'test', value: 123 };
			mockStorage.setItem('test-key', JSON.stringify(data));

			const result = localStorage.get<typeof data>('test-key');

			expect(result).toEqual(data);
		});

		it('should return null for non-existent key', () => {
			const result = localStorage.get('non-existent-key');
			expect(result).toBeNull();
		});

		it('should return null for invalid JSON', () => {
			mockStorage.setItem('invalid-json', 'not valid json{');

			const result = localStorage.get('invalid-json');

			expect(result).toBeNull();
		});

		it('should handle complex nested objects', () => {
			const complexData = {
				nested: {
					array: [1, 2, 3],
					object: { key: 'value' },
				},
			};
			mockStorage.setItem('complex', JSON.stringify(complexData));

			const result = localStorage.get<typeof complexData>('complex');

			expect(result).toEqual(complexData);
		});

		it('should handle arrays', () => {
			const array = [1, 2, 3, 'test'];
			mockStorage.setItem('array', JSON.stringify(array));

			const result = localStorage.get<typeof array>('array');

			expect(result).toEqual(array);
		});

		it('should handle primitive values', () => {
			mockStorage.setItem('string', JSON.stringify('test'));
			mockStorage.setItem('number', JSON.stringify(42));
			mockStorage.setItem('boolean', JSON.stringify(true));

			expect(localStorage.get<string>('string')).toBe('test');
			expect(localStorage.get<number>('number')).toBe(42);
			expect(localStorage.get<boolean>('boolean')).toBe(true);
		});
	});

	describe('set', () => {
		it('should save valid data', () => {
			const data = { name: 'test' };
			localStorage.set('test-key', data);

			const stored = mockStorage.getItem('test-key');
			expect(stored).toBe(JSON.stringify(data));
		});

		it('should handle complex objects', () => {
			const complexData = {
				nested: { array: [1, 2, 3] },
			};
			localStorage.set('complex', complexData);

			const stored = mockStorage.getItem('complex');
			expect(JSON.parse(stored!)).toEqual(complexData);
		});

		it('should handle arrays', () => {
			const array = [1, 2, 3];
			localStorage.set('array', array);

			const stored = mockStorage.getItem('array');
			expect(JSON.parse(stored!)).toEqual(array);
		});

		it('should handle error gracefully when storage quota exceeded', () => {
			const alertSpy = vi
				.spyOn(window, 'alert')
				.mockImplementation(() => {});

			// Mock setItem to throw quota exceeded error
			mockStorage.setItem = vi.fn(() => {
				const error = new Error('QuotaExceededError');
				error.name = 'QuotaExceededError';
				throw error;
			});

			localStorage.set('test', { data: 'test' });

			expect(alertSpy).toHaveBeenCalledWith('Storage quota exceeded');

			alertSpy.mockRestore();
		});

		it('should log to console.error for non-quota errors', () => {
			const consoleErrorSpy = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});

			// Mock setItem to throw a different error
			mockStorage.setItem = vi.fn(() => {
				throw new Error('Some other error');
			});

			localStorage.set('test', { data: 'test' });

			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'Failed to save to localStorage:',
				expect.any(Error),
			);

			consoleErrorSpy.mockRestore();
		});

		it('should overwrite existing key', () => {
			localStorage.set('key', { value: 1 });
			localStorage.set('key', { value: 2 });

			const result = localStorage.get<{ value: number }>('key');
			expect(result?.value).toBe(2);
		});
	});

	describe('remove', () => {
		it('should remove existing key', () => {
			mockStorage.setItem('test-key', 'test-value');
			localStorage.remove('test-key');

			expect(mockStorage.getItem('test-key')).toBeNull();
		});

		it('should handle removing non-existent key without error', () => {
			expect(() => localStorage.remove('non-existent')).not.toThrow();
		});

		it('should handle error gracefully', () => {
			const consoleErrorSpy = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});

			// Mock removeItem to throw error
			mockStorage.removeItem = vi.fn(() => {
				throw new Error('Storage error');
			});

			localStorage.remove('test');

			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'Failed to remove from localStorage:',
				expect.any(Error),
			);

			consoleErrorSpy.mockRestore();
		});
	});
});

describe('sessionStorage', () => {
	let mockStorage: ReturnType<typeof createMockStorage>;

	beforeEach(() => {
		mockStorage = createMockStorage();
		Object.defineProperty(window, 'sessionStorage', {
			value: mockStorage,
			writable: true,
		});
		mockStorage.clear();
	});

	describe('get', () => {
		it('should retrieve valid JSON data', () => {
			const data = { name: 'test', value: 123 };
			mockStorage.setItem('test-key', JSON.stringify(data));

			const result = sessionStorage.get<typeof data>('test-key');

			expect(result).toEqual(data);
		});

		it('should return null for non-existent key', () => {
			const result = sessionStorage.get('non-existent-key');
			expect(result).toBeNull();
		});

		it('should return null for invalid JSON', () => {
			mockStorage.setItem('invalid-json', 'not valid json{');

			const result = sessionStorage.get('invalid-json');

			expect(result).toBeNull();
		});
	});

	describe('set', () => {
		it('should save valid data', () => {
			const data = { name: 'test' };
			sessionStorage.set('test-key', data);

			const stored = mockStorage.getItem('test-key');
			expect(stored).toBe(JSON.stringify(data));
		});

		it('should handle error gracefully when storage quota exceeded', () => {
			const alertSpy = vi
				.spyOn(window, 'alert')
				.mockImplementation(() => {});
			const consoleErrorSpy = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});

			// Mock setItem to throw quota exceeded error
			mockStorage.setItem = vi.fn(() => {
				const error = new Error('QuotaExceededError');
				error.name = 'QuotaExceededError';
				throw error;
			});

			sessionStorage.set('test', { data: 'test' });

			expect(alertSpy).toHaveBeenCalledWith('Storage quota exceeded');
			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'Failed to save to sessionStorage:',
				expect.any(Error),
			);

			alertSpy.mockRestore();
			consoleErrorSpy.mockRestore();
		});

		it('should handle error gracefully', () => {
			const consoleErrorSpy = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});

			mockStorage.setItem = vi.fn(() => {
				throw new Error('Storage error');
			});

			sessionStorage.set('test', { data: 'test' });

			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'Failed to save to sessionStorage:',
				expect.any(Error),
			);

			consoleErrorSpy.mockRestore();
		});
	});

	describe('remove', () => {
		it('should remove existing key', () => {
			mockStorage.setItem('test-key', 'test-value');
			sessionStorage.remove('test-key');

			expect(mockStorage.getItem('test-key')).toBeNull();
		});

		it('should handle error gracefully', () => {
			const consoleErrorSpy = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});

			mockStorage.removeItem = vi.fn(() => {
				throw new Error('Storage error');
			});

			sessionStorage.remove('test');

			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'Failed to remove from sessionStorage:',
				expect.any(Error),
			);

			consoleErrorSpy.mockRestore();
		});
	});
});

describe('getFilterState', () => {
	let mockStorage: ReturnType<typeof createMockStorage>;

	beforeEach(() => {
		mockStorage = createMockStorage();
		Object.defineProperty(window, 'sessionStorage', {
			value: mockStorage,
			writable: true,
		});
		mockStorage.clear();
	});

	it('should retrieve FilterState from sessionStorage', () => {
		const filterState: FilterState = {
			statuses: ['todo', 'in-progress'],
			sortBy: 'dueDate',
			sortOrder: 'asc',
			searchQuery: 'test',
		};

		mockStorage.setItem(
			STORAGE_KEYS.FILTER_STATE,
			JSON.stringify(filterState),
		);

		const result = getFilterState();

		expect(result).toEqual(filterState);
	});

	it('should return null when no FilterState exists', () => {
		const result = getFilterState();
		expect(result).toBeNull();
	});

	it('should return null for invalid FilterState data', () => {
		mockStorage.setItem(STORAGE_KEYS.FILTER_STATE, 'invalid json');

		const result = getFilterState();

		expect(result).toBeNull();
	});
});

describe('saveFilterState', () => {
	let mockStorage: ReturnType<typeof createMockStorage>;

	beforeEach(() => {
		mockStorage = createMockStorage();
		Object.defineProperty(window, 'sessionStorage', {
			value: mockStorage,
			writable: true,
		});
		mockStorage.clear();
	});

	it('should save FilterState to sessionStorage', () => {
		const filterState: FilterState = {
			statuses: ['completed'],
			sortBy: 'priority',
			sortOrder: 'desc',
			searchQuery: 'query',
		};

		saveFilterState(filterState);

		const stored = mockStorage.getItem(STORAGE_KEYS.FILTER_STATE);
		expect(JSON.parse(stored!)).toEqual(filterState);
	});

	it('should overwrite existing FilterState', () => {
		const initialState: FilterState = {
			statuses: ['todo'],
			sortBy: 'dueDate',
			sortOrder: 'asc',
			searchQuery: '',
		};

		const newState: FilterState = {
			statuses: ['completed'],
			sortBy: 'priority',
			sortOrder: 'desc',
			searchQuery: 'new',
		};

		saveFilterState(initialState);
		saveFilterState(newState);

		const result = getFilterState();
		expect(result).toEqual(newState);
	});
});
