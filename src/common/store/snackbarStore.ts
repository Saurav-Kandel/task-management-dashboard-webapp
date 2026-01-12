import { create } from 'zustand';

import type {
	SnackbarState,
	SnackbarSeverity,
} from 'src/common/types/storeTypes';

export const useSnackbarStore = create<SnackbarState>((set) => ({
	open: false,
	message: '',
	severity: 'success',
	id: null,
	showSnackbar: (message: string, severity: SnackbarSeverity = 'success') =>
		set({
			open: true,
			message,
			severity,
			id: Date.now(),
		}),
	hideSnackbar: () => set({ open: false }),
}));
