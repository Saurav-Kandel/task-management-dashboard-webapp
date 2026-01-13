import React, { Suspense, useMemo } from 'react';
import { RouterProvider } from 'react-router-dom';

import {
	CircularProgress,
	ThemeProvider,
	createTheme,
	CssBaseline,
	Box,
} from '@mui/material';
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
					<Suspense
						fallback={
							<Box
								sx={{
									display: 'flex',
									justifyContent: 'center',
									alignItems: 'center',
									minHeight: '100vh',
								}}
							>
								<CircularProgress />
							</Box>
						}
					>
						<RouterProvider router={router} />
					</Suspense>
					<AppSnackbar />
				</LocalizationProvider>
			</ThemeProvider>
		</ErrorBoundary>
	);
};

export default App;
