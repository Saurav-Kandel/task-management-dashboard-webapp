import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import BarChartIcon from '@mui/icons-material/BarChart';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import HomeIcon from '@mui/icons-material/Home';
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
	Tooltip,
	useTheme,
	Divider,
} from '@mui/material';

import { ConfirmationDialog } from 'src/common/components/dialog/ConfirmationDialog';
import { useSnackbarStore } from 'src/common/store/snackbarStore';
import { useThemeStore } from 'src/common/store/themeStore';
import { STORAGE_KEYS } from 'src/constants/task';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { sessionStorage } from 'src/utils/storage';

export const AppHeader: React.FC = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const theme = useTheme();
	const mode = useThemeStore((state) => state.mode);
	const toggleTheme = useThemeStore((state) => state.toggleTheme);
	const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
	const deleteAllTasks = useTaskStore((state) => state.deleteAllTasks);

	const [userName, setUserName] = useState<string | null>(null);
	const [settingsAnchorEl, setSettingsAnchorEl] =
		useState<null | HTMLElement>(null);
	const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(
		null,
	);
	const [isCleanupDialogOpen, setIsCleanupDialogOpen] = useState(false);

	const isSettingsMenuOpen = Boolean(settingsAnchorEl);
	const isExportMenuOpen = Boolean(exportAnchorEl);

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

	const handleExportClick = (event: React.MouseEvent<HTMLElement>) => {
		event.stopPropagation();
		setExportAnchorEl(event.currentTarget);
	};

	const handleExportMenuClose = () => {
		setExportAnchorEl(null);
	};

	const handleExportJSON = () => {
		const tasks = useTaskStore.getState().tasks;
		if (tasks.length === 0) {
			showSnackbar('No tasks to export', 'info');
			handleExportMenuClose();
			handleSettingsClose();
			return;
		}

		const dataStr = JSON.stringify(tasks, null, 2);
		const dataBlob = new Blob([dataStr], { type: 'application/json' });
		const url = URL.createObjectURL(dataBlob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		showSnackbar(
			'Tasks prepared for export as JSON successfully!',
			'success',
		);
		handleExportMenuClose();
		handleSettingsClose();
	};

	const handleExportCSV = () => {
		const tasks = useTaskStore.getState().tasks;
		if (tasks.length === 0) {
			showSnackbar('No tasks to export', 'info');
			handleExportMenuClose();
			handleSettingsClose();
			return;
		}

		// CSV headers
		const headers = [
			'ID',
			'Title',
			'Description',
			'Status',
			'Priority',
			'Due Date',
			'Created At',
			'Updated At',
		];

		// Convert tasks to CSV rows
		const rows = tasks.map((task) => [
			task.id,
			`"${task.title.replace(/"/g, '""')}"`,
			`"${task.description.replace(/"/g, '""')}"`,
			task.status,
			task.priority,
			task.dueDate,
			task.createdAt,
			task.updatedAt,
		]);

		// Combine headers and rows
		const csvContent = [
			headers.join(','),
			...rows.map((row) => row.join(',')),
		].join('\n');

		const dataBlob = new Blob([csvContent], {
			type: 'text/csv;charset=utf-8;',
		});
		const url = URL.createObjectURL(dataBlob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `tasks-${new Date().toISOString().split('T')[0]}.csv`;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		showSnackbar(
			'Tasks prepared for export as CSV successfully!',
			'success',
		);
		handleExportMenuClose();
		handleSettingsClose();
	};

	const handleStatsClick = () => {
		navigate('/stats');
	};

	const handleHomeClick = () => {
		navigate('/dashboard');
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
						marginRight: { xs: 1, sm: 2 },
					}}
				>
					Task Management Dashboard
				</Typography>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: { xs: 1, sm: 2 },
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
					{location.pathname === '/dashboard' && (
						<Tooltip title='View Statistics' arrow>
							<IconButton
								color='inherit'
								onClick={handleStatsClick}
								aria-label='view statistics'
								data-testid='stats-button'
								sx={{
									transition: 'all 0.3s ease',
									'&:hover': {
										transform: 'scale(1.1)',
										background:
											theme.palette.mode === 'dark'
												? 'rgba(0, 0, 0, 0.3)'
												: 'rgba(255, 255, 255, 0.2)',
									},
								}}
							>
								<BarChartIcon />
							</IconButton>
						</Tooltip>
					)}
					{location.pathname === '/stats' && (
						<Tooltip title='Go to Dashboard' arrow>
							<IconButton
								color='inherit'
								onClick={handleHomeClick}
								aria-label='go to dashboard'
								data-testid='home-button'
								sx={{
									transition: 'all 0.3s ease',
									'&:hover': {
										transform: 'scale(1.1)',
										background:
											theme.palette.mode === 'dark'
												? 'rgba(0, 0, 0, 0.3)'
												: 'rgba(255, 255, 255, 0.2)',
									},
								}}
							>
								<HomeIcon />
							</IconButton>
						</Tooltip>
					)}
					<Tooltip title='Settings' arrow>
						<IconButton
							color='inherit'
							onClick={handleSettingsClick}
							aria-label='settings'
							aria-controls={
								isSettingsMenuOpen ? 'settings-menu' : undefined
							}
							aria-haspopup='true'
							aria-expanded={
								isSettingsMenuOpen ? 'true' : undefined
							}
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
					</Tooltip>
					<Menu
						id='settings-menu'
						data-testid='settings-menu-menu'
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
								onClick={handleExportClick}
								data-testid='export-tasks-menu-item'
							>
								<ListItemIcon>
									<FileDownloadIcon fontSize='small' />
								</ListItemIcon>
								<ListItemText>Export tasks</ListItemText>
							</MenuItem>
						)}
						{location.pathname === '/dashboard' && <Divider />}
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
					<Menu
						id='export-menu'
						anchorEl={exportAnchorEl}
						open={isExportMenuOpen}
						onClose={handleExportMenuClose}
						anchorOrigin={{
							vertical: 'top',
							horizontal: 'left',
						}}
						transformOrigin={{
							vertical: 'top',
							horizontal: 'right',
						}}
						PaperProps={{
							sx: {
								borderRadius: 2,
								mt: 1,
								minWidth: 150,
								boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
							},
						}}
					>
						<MenuItem
							onClick={handleExportJSON}
							data-testid='export-json-menu-item'
						>
							<ListItemText>Export as JSON</ListItemText>
						</MenuItem>
						<MenuItem
							onClick={handleExportCSV}
							data-testid='export-csv-menu-item'
						>
							<ListItemText>Export as CSV</ListItemText>
						</MenuItem>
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
