import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import DarkModeIcon from '@mui/icons-material/DarkMode';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import LightModeIcon from '@mui/icons-material/LightMode';
import SettingsIcon from '@mui/icons-material/Settings';
import {
	AppBar,
	Toolbar,
	Typography,
	Box,
	IconButton,
	Menu,
	MenuItem,
	ListItemIcon,
	ListItemText,
	useTheme,
} from '@mui/material';

import { ConfirmationDialog } from 'src/common/components/dialog/ConfirmationDialog';
import { useSnackbarStore } from 'src/common/store/snackbarStore';
import { useThemeStore } from 'src/common/store/themeStore';
import { STORAGE_KEYS } from 'src/constants/task';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { sessionStorage } from 'src/utils/storage';

export const AppHeader: React.FC = () => {
	const location = useLocation();
	const theme = useTheme();
	const mode = useThemeStore((state) => state.mode);
	const toggleTheme = useThemeStore((state) => state.toggleTheme);
	const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
	const deleteAllTasks = useTaskStore((state) => state.deleteAllTasks);

	const [userName, setUserName] = useState<string | null>(null);
	const [settingsAnchorEl, setSettingsAnchorEl] =
		useState<null | HTMLElement>(null);
	const [isCleanupDialogOpen, setIsCleanupDialogOpen] = useState(false);

	const isSettingsMenuOpen = Boolean(settingsAnchorEl);

	useEffect(() => {
		const storedUserName = sessionStorage.get<string>(
			STORAGE_KEYS.USER_NAME,
		);
		setUserName(storedUserName);
	}, [location.pathname, mode]);

	const handleSettingsClick = (event: React.MouseEvent<HTMLElement>) => {
		setSettingsAnchorEl(event.currentTarget);
	};

	const handleSettingsClose = () => {
		setSettingsAnchorEl(null);
	};

	const handleThemeToggle = () => {
		toggleTheme();
		const newMode = mode === 'light' ? 'dark' : 'light';
		showSnackbar(`Switched to ${newMode} theme`, 'success');
		handleSettingsClose();
	};

	const handleCleanupClick = () => {
		setIsCleanupDialogOpen(true);
		handleSettingsClose();
	};

	const handleCleanupConfirm = () => {
		deleteAllTasks();
		sessionStorage.remove(STORAGE_KEYS.FILTER_STATE);
		showSnackbar('Dashboard cleaned up successfully!', 'success');
		setIsCleanupDialogOpen(false);
	};

	const handleCleanupCancel = () => {
		setIsCleanupDialogOpen(false);
	};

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
						onClick={handleSettingsClick}
						aria-label='settings'
						aria-controls={
							isSettingsMenuOpen ? 'settings-menu' : undefined
						}
						aria-haspopup='true'
						aria-expanded={isSettingsMenuOpen ? 'true' : undefined}
						data-testid='settings-button'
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
						<SettingsIcon />
					</IconButton>
					<Menu
						id='settings-menu'
						anchorEl={settingsAnchorEl}
						open={isSettingsMenuOpen}
						onClose={handleSettingsClose}
						anchorOrigin={{
							vertical: 'bottom',
							horizontal: 'right',
						}}
						transformOrigin={{
							vertical: 'top',
							horizontal: 'right',
						}}
						PaperProps={{
							sx: {
								borderRadius: 2,
								mt: 1,
								minWidth: 200,
								boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
							},
						}}
					>
						<MenuItem
							onClick={handleThemeToggle}
							data-testid='toggle-theme-menu-item'
						>
							<ListItemIcon>
								{mode === 'light' ? (
									<DarkModeIcon fontSize='small' />
								) : (
									<LightModeIcon fontSize='small' />
								)}
							</ListItemIcon>
							<ListItemText>Toggle Theme</ListItemText>
						</MenuItem>
						{location.pathname === '/dashboard' && (
							<MenuItem
								onClick={handleCleanupClick}
								data-testid='cleanup-dashboard-menu-item'
							>
								<ListItemIcon>
									<DeleteOutlineIcon fontSize='small' />
								</ListItemIcon>
								<ListItemText>Clean up dashboard</ListItemText>
							</MenuItem>
						)}
					</Menu>
				</Box>
			</Toolbar>
			<ConfirmationDialog
				title='Clean up dashboard?'
				modalOpen={isCleanupDialogOpen}
				modalContent='This will delete all tasks and clear all filters. This action cannot be undone.'
				handleYes={handleCleanupConfirm}
				handleNo={handleCleanupCancel}
				handleModalCLose={handleCleanupCancel}
			/>
		</AppBar>
	);
};
