import React, { useMemo } from 'react';
import { RouterProvider } from 'react-router-dom';

import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { ErrorBoundary } from 'src/app/ErrorBoundary';
import { AppSnackbar } from 'src/common/components/snackbar/AppSnackbar';
import { useThemeStore } from 'src/common/store/themeStore';

import { router } from './router';

import 'src/styles/App.css';

const App: React.FC = () => {
	const mode = useThemeStore((state) => state.mode);

	const theme = useMemo(
		() =>
			createTheme({
				palette: { mode },
			}),
		[mode],
	);

	return (
		<ErrorBoundary>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<LocalizationProvider dateAdapter={AdapterDayjs}>
					<RouterProvider router={router} />
					<AppSnackbar />
				</LocalizationProvider>
			</ThemeProvider>
		</ErrorBoundary>
	);
};

export default App;
