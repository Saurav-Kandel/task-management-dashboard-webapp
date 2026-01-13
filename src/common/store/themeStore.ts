import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { ThemeMode, ThemeState } from 'src/common/types/storeTypes';

export const useThemeStore = create<ThemeState>()(
	persist(
		(set) => ({
			mode: 'light',
			toggleTheme: () =>
				set((state) => ({
					mode: state.mode === 'light' ? 'dark' : 'light',
				})),
			setTheme: (mode: ThemeMode) => set({ mode }),
		}),
		{
			name: 'theme-storage',
		},
	),
);
