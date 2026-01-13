import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
	Container,
	Box,
	TextField,
	Button,
	Typography,
	Paper,
	useTheme,
} from '@mui/material';

import { STORAGE_KEYS } from 'src/constants/task';
import { sessionStorage } from 'src/utils/storage';

export const LandingPage: React.FC = () => {
	const theme = useTheme();
	const [userName, setUserName] = useState<string>('');
	const navigate = useNavigate();

	const handleContinue = () => {
		if (userName.trim()) {
			sessionStorage.set(STORAGE_KEYS.USER_NAME, userName.trim());
		}
		navigate('/dashboard', { replace: true });
	};

	useEffect(() => {
		sessionStorage.remove(STORAGE_KEYS.USER_NAME);
	}, []);

	return (
		<Box
			sx={{
				minHeight: 'calc(100vh - 64px)',
				background:
					'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
				display: 'flex',
				alignItems: 'center',
				py: { xs: 2, sm: 4, md: 8 },
				px: { xs: 1, sm: 2 },
			}}
		>
			<Container
				maxWidth='sm'
				sx={{
					px: { xs: 1, sm: 2, md: 3 },
				}}
			>
				<Paper
					elevation={8}
					sx={{
						p: { xs: 2, sm: 3, md: 5 },
						borderRadius: 4,
						background:
							theme.palette.mode === 'dark'
								? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.paper} 100%)`
								: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.98) 100%)',
						backdropFilter: 'blur(10px)',
						transition: 'transform 0.3s ease, box-shadow 0.3s ease',
						'&:hover': {
							transform: 'translateY(-4px)',
							boxShadow: 12,
						},
					}}
				>
					<Box
						sx={{
							textAlign: 'center',
							mb: { xs: 2, sm: 3, md: 4 },
						}}
					>
						<Typography
							variant='h3'
							component='h1'
							gutterBottom
							sx={{
								fontWeight: 700,
								fontSize: {
									xs: '1.75rem',
									sm: '2.125rem',
									md: '3rem',
								},
								background:
									'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
								backgroundClip: 'text',
								WebkitBackgroundClip: 'text',
								WebkitTextFillColor: 'transparent',
							}}
						>
							Task Management Dashboard
						</Typography>
						<Typography
							variant='body1'
							color='text.secondary'
							sx={{
								fontSize: {
									xs: '0.9rem',
									sm: '1rem',
									md: '1.1rem',
								},
								mt: { xs: 1, sm: 1.5, md: 2 },
							}}
						>
							Welcome! Get started by entering your name
							(optional).
						</Typography>
					</Box>

					<Box sx={{ mb: { xs: 2, sm: 2.5, md: 3 } }}>
						<TextField
							fullWidth
							label='Enter your name'
							value={userName}
							onChange={(e) => setUserName(e.target.value)}
							placeholder='Your name (optional)'
							variant='outlined'
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									handleContinue();
								}
							}}
							sx={{
								'& .MuiOutlinedInput-root': {
									borderRadius: 2,
									transition: 'all 0.3s ease',
									'&:hover': {
										transform: 'translateY(-2px)',
									},
								},
							}}
							data-testid='user-name-input'
						/>
					</Box>

					<Box sx={{ mb: { xs: 2, sm: 2.5, md: 3 } }}>
						<Typography
							variant='caption'
							color='text.secondary'
							sx={{
								fontStyle: 'italic',
								fontSize: {
									xs: '0.75rem',
									sm: '0.8rem',
									md: '0.85rem',
								},
							}}
							data-testid='disclaimer'
						>
							* This information is optional and is only used
							within the application. It is not persisted anywhere
							outside of your current session.
						</Typography>
					</Box>

					<Button
						fullWidth
						variant='contained'
						size='large'
						onClick={handleContinue}
						sx={{
							borderRadius: 2,
							py: { xs: 1, sm: 1.25, md: 1.5 },
							fontSize: {
								xs: '0.95rem',
								sm: '1rem',
								md: '1.1rem',
							},
							fontWeight: 600,
							background:
								'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
							boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
							transition: 'all 0.3s ease',
							'&:hover': {
								transform: 'translateY(-2px)',
								boxShadow:
									'0 6px 20px rgba(102, 126, 234, 0.6)',
								background:
									'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
							},
						}}
						data-testid='continue-button'
					>
						Continue
					</Button>
				</Paper>
			</Container>
		</Box>
	);
};
