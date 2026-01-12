export type ThemeMode = 'light' | 'dark';

export interface ThemeState {
	mode: ThemeMode;
	toggleTheme: () => void;
	setTheme: (mode: ThemeMode) => void;
}

export type SnackbarSeverity = 'success' | 'error' | 'warning' | 'info';

export interface SnackbarState {
	open: boolean;
	message: string;
	severity: SnackbarSeverity;
	id: number | null;
	showSnackbar: (message: string, severity?: SnackbarSeverity) => void;
	hideSnackbar: () => void;
}
