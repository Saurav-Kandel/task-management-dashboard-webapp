import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { AppBar, Toolbar, Typography, Box, IconButton } from '@mui/material';

import { useThemeStore } from 'src/common/store/themeStore';
import { STORAGE_KEYS } from 'src/constants/task';
import { sessionStorage } from 'src/utils/storage';

export const AppHeader: React.FC = () => {
	const location = useLocation();
	const mode = useThemeStore((state) => state.mode);
	const toggleTheme = useThemeStore((state) => state.toggleTheme);

	const [userName, setUserName] = useState<string | null>(null);

	useEffect(() => {
		const storedUserName = sessionStorage.get<string>(
			STORAGE_KEYS.USER_NAME,
		);
		setUserName(storedUserName);
	}, [location.pathname, mode]);

	return (
		<AppBar position='static' data-testid='app-header'>
			<Toolbar>
				<Typography variant='h6' component='div' sx={{ flexGrow: 1 }}>
					Task Management Dashboard
				</Typography>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: 2,
					}}
				>
					{userName && (
						<Box data-testid='greeting-message'>
							<Typography variant='body1' component='span'>
								Welcome, {userName}!
							</Typography>
						</Box>
					)}
					<IconButton
						color='inherit'
						onClick={toggleTheme}
						aria-label='toggle theme'
						data-testid='theme-toggle-button'
					>
						{mode === 'light' ? (
							<DarkModeIcon />
						) : (
							<LightModeIcon />
						)}
					</IconButton>
				</Box>
			</Toolbar>
		</AppBar>
	);
};
