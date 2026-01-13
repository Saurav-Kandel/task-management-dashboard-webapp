import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

import { useSnackbarStore } from 'src/common/store/snackbarStore';

describe('useSnackbarStore', () => {
	beforeEach(() => {
		const store = useSnackbarStore.getState();
		store.open = false;
		store.message = '';
		store.severity = 'success';
		store.id = null;
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('should have initial state', () => {
		const state = useSnackbarStore.getState();

		expect(state.open).toBe(false);
		expect(state.message).toBe('');
		expect(state.severity).toBe('success');
		expect(state.id).toBeNull();
	});

	it('should show snackbar with default severity', () => {
		const store = useSnackbarStore.getState();
		store.showSnackbar('Test message');

		const state = useSnackbarStore.getState();
		expect(state.open).toBe(true);
		expect(state.message).toBe('Test message');
		expect(state.severity).toBe('success');
		expect(state.id).toBeTypeOf('number');
		expect(state.id).not.toBeNull();
	});

	it('should show snackbar with custom severity', () => {
		const store = useSnackbarStore.getState();
		store.showSnackbar('Error message', 'error');

		const state = useSnackbarStore.getState();
		expect(state.open).toBe(true);
		expect(state.message).toBe('Error message');
		expect(state.severity).toBe('error');
		expect(state.id).toBeTypeOf('number');
	});

	it('should generate unique id for each snackbar', () => {
		// Mock Date.now() to return different values for each call
		let callCount = 0;
		const mockDateNow = vi.spyOn(Date, 'now').mockImplementation(() => {
			return 1000000 + callCount++ * 1000;
		});

		const store = useSnackbarStore.getState();

		store.showSnackbar('First message');
		const firstId = useSnackbarStore.getState().id;

		store.showSnackbar('Second message');
		const secondId = useSnackbarStore.getState().id;

		expect(firstId).not.toBe(secondId);
		expect(firstId).toBeTypeOf('number');
		expect(secondId).toBeTypeOf('number');

		mockDateNow.mockRestore();
	});

	it('should hide snackbar', () => {
		const store = useSnackbarStore.getState();

		store.showSnackbar('Test message');
		expect(useSnackbarStore.getState().open).toBe(true);

		store.hideSnackbar();
		const state = useSnackbarStore.getState();

		expect(state.open).toBe(false);
		expect(state.message).toBe('Test message');
		expect(state.severity).toBe('success');
	});

	it('should handle all severity types', () => {
		const store = useSnackbarStore.getState();
		const severities = ['success', 'error', 'warning', 'info'] as const;

		severities.forEach((severity) => {
			store.showSnackbar(`${severity} message`, severity);
			const state = useSnackbarStore.getState();

			expect(state.severity).toBe(severity);
			expect(state.message).toBe(`${severity} message`);
		});
	});

	it('should hide snackbar multiple times without error', () => {
		const store = useSnackbarStore.getState();

		store.hideSnackbar();
		store.hideSnackbar();
		store.hideSnackbar();

		const state = useSnackbarStore.getState();
		expect(state.open).toBe(false);
	});
});
