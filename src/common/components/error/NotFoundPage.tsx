import React from 'react';
import { useNavigate } from 'react-router-dom';

import HomeIcon from '@mui/icons-material/Home';
import {
	Box,
	Button,
	Container,
	Typography,
	Paper,
	useTheme,
} from '@mui/material';

export const NotFoundPage: React.FC = () => {
	const theme = useTheme();
	const navigate = useNavigate();

	const handleGoHome = () => {
		navigate('/dashboard', { replace: true });
	};

	return (
		<Box
			sx={{
				minHeight: 'calc(100vh - 64px)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				background:
					'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)',
				py: { xs: 2, sm: 4 },
				px: { xs: 1, sm: 2 },
			}}
		>
			<Container maxWidth='sm'>
				<Paper
					elevation={8}
					sx={{
						p: { xs: 3, sm: 4, md: 5 },
						borderRadius: 4,
						textAlign: 'center',
						background:
							theme.palette.mode === 'dark'
								? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.paper} 100%)`
								: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.98) 100%)',
						backdropFilter: 'blur(10px)',
					}}
				>
					<Typography
						variant='h1'
						component='h1'
						gutterBottom
						sx={{
							fontWeight: 700,
							fontSize: { xs: '4rem', sm: '5rem', md: '6rem' },
							background:
								'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
							backgroundClip: 'text',
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
							mb: 2,
						}}
					>
						404
					</Typography>

					<Typography
						variant='h4'
						component='h2'
						gutterBottom
						sx={{
							fontWeight: 600,
							mb: 2,
						}}
					>
						Page Not Found
					</Typography>

					<Typography
						variant='body1'
						color='text.secondary'
						sx={{ mb: 4 }}
					>
						The page you&apos;re looking for doesn&apos;t exist or
						has been moved. Please check the URL or return to the
						home page.
					</Typography>

					<Button
						variant='contained'
						size='large'
						startIcon={<HomeIcon />}
						onClick={handleGoHome}
						sx={{
							borderRadius: 2,
							py: { xs: 1, sm: 1.25, md: 1.5 },
							px: { xs: 3, sm: 4 },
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
							'&:focus-visible': {
								outline: `2px solid ${theme.palette.primary.main}`,
								outlineOffset: 2,
							},
						}}
						aria-label='Go to home page'
					>
						Go to Home Page
					</Button>
				</Paper>
			</Container>
		</Box>
	);
};
