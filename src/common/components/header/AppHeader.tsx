import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import {
	AppBar,
	Toolbar,
	Typography,
	Box,
	IconButton,
	useTheme,
} from '@mui/material';

import { useSnackbarStore } from 'src/common/store/snackbarStore';
import { useThemeStore } from 'src/common/store/themeStore';
import { STORAGE_KEYS } from 'src/constants/task';
import { sessionStorage } from 'src/utils/storage';

export const AppHeader: React.FC = () => {
	const location = useLocation();
	const theme = useTheme();
	const mode = useThemeStore((state) => state.mode);
	const toggleTheme = useThemeStore((state) => state.toggleTheme);
	const showSnackbar = useSnackbarStore((state) => state.showSnackbar);

	const [userName, setUserName] = useState<string | null>(null);

	useEffect(() => {
		const storedUserName = sessionStorage.get<string>(
			STORAGE_KEYS.USER_NAME,
		);
		setUserName(storedUserName);
	}, [location.pathname, mode]);

	return (
		<AppBar
			position='static'
			data-testid='app-header'
			sx={{
				background:
					'linear-gradient(135deg, rgba(99, 102, 241, 0.95) 0%, rgba(168, 85, 247, 0.95) 100%)',
				boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
			}}
		>
			<Toolbar sx={{ py: 1.5 }}>
				<Typography
					variant='h6'
					component='div'
					sx={{
						flexGrow: 1,
						fontWeight: 700,
						fontSize: { xs: '1rem', sm: '1.25rem' },
					}}
				>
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
						<Box
							data-testid='greeting-message'
							sx={{
								px: 2,
								py: 0.5,
								borderRadius: 2,
								background:
									theme.palette.mode === 'dark'
										? 'rgba(0, 0, 0, 0.3)'
										: 'rgba(255, 255, 255, 0.2)',
								backdropFilter: 'blur(10px)',
							}}
						>
							<Typography
								variant='body1'
								component='span'
								sx={{ fontWeight: 600, color: 'inherit' }}
							>
								Welcome, {userName}!
							</Typography>
						</Box>
					)}
					<IconButton
						color='inherit'
						onClick={() => {
							toggleTheme();
							const newMode = mode === 'light' ? 'dark' : 'light';
							showSnackbar(
								`Switched to ${newMode} theme`,
								'success',
							);
						}}
						aria-label='toggle theme'
						data-testid='theme-toggle-button'
						sx={{
							transition: 'all 0.3s ease',
							'&:hover': {
								transform: 'rotate(180deg) scale(1.1)',
								background:
									theme.palette.mode === 'dark'
										? 'rgba(0, 0, 0, 0.3)'
										: 'rgba(255, 255, 255, 0.2)',
							},
						}}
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
