import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
	Container,
	Box,
	TextField,
	Button,
	Typography,
	Paper,
} from '@mui/material';

import { STORAGE_KEYS } from 'src/constants/task';
import { sessionStorage } from 'src/utils/storage';

export const LandingPage: React.FC = () => {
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
		<Container maxWidth='sm' sx={{ py: 8 }}>
			<Paper elevation={3} sx={{ p: 4 }}>
				<Box sx={{ textAlign: 'center', mb: 4 }}>
					<Typography variant='h3' component='h1' gutterBottom>
						Task Management Dashboard
					</Typography>
					<Typography variant='body1' color='text.secondary'>
						Welcome! Get started by entering your name (optional).
					</Typography>
				</Box>

				<Box sx={{ mb: 3 }}>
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
						data-testid='user-name-input'
					/>
				</Box>

				<Box sx={{ mb: 3 }}>
					<Typography
						variant='caption'
						color='text.secondary'
						sx={{ fontStyle: 'italic' }}
						data-testid='disclaimer'
					>
						* This information is optional and is only used within
						the application. It is not persisted anywhere outside of
						your current session.
					</Typography>
				</Box>

				<Button
					fullWidth
					variant='contained'
					size='large'
					onClick={handleContinue}
					data-testid='continue-button'
				>
					Continue
				</Button>
			</Paper>
		</Container>
	);
};
