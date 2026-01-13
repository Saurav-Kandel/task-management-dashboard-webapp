import { describe, it, expect, beforeEach, vi } from 'vitest';

import { useThemeStore } from 'src/common/store/themeStore';

describe('useThemeStore', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		const store = useThemeStore.getState();
		store.setTheme('light');
		vi.clearAllMocks();
	});

	it('should have initial state with light mode', () => {
		const state = useThemeStore.getState();

		expect(state.mode).toBe('light');
	});

	it('should toggle theme from light to dark', () => {
		const store = useThemeStore.getState();
		store.setTheme('light');
		store.toggleTheme();

		const state = useThemeStore.getState();
		expect(state.mode).toBe('dark');
	});

	it('should toggle theme from dark to light', () => {
		const store = useThemeStore.getState();
		store.setTheme('dark');
		store.toggleTheme();

		const state = useThemeStore.getState();
		expect(state.mode).toBe('light');
	});

	it('should set theme to light', () => {
		const store = useThemeStore.getState();
		store.setTheme('dark');
		store.setTheme('light');

		const state = useThemeStore.getState();
		expect(state.mode).toBe('light');
	});

	it('should set theme to dark', () => {
		const store = useThemeStore.getState();
		store.setTheme('light');
		store.setTheme('dark');

		const state = useThemeStore.getState();
		expect(state.mode).toBe('dark');
	});

	it('should toggle theme multiple times', () => {
		const store = useThemeStore.getState();
		store.setTheme('light');

		store.toggleTheme();
		expect(useThemeStore.getState().mode).toBe('dark');

		store.toggleTheme();
		expect(useThemeStore.getState().mode).toBe('light');

		store.toggleTheme();
		expect(useThemeStore.getState().mode).toBe('dark');
	});
});
