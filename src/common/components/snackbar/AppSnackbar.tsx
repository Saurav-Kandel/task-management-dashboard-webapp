import React from 'react';

import { Snackbar, Alert } from '@mui/material';

import { useSnackbarStore } from 'src/common/store/snackbarStore';

export const AppSnackbar: React.FC = () => {
	const { open, message, severity, id, hideSnackbar } = useSnackbarStore();

	const handleClose = () => {
		hideSnackbar();
	};

	return (
		<Snackbar
			key={id}
			open={open}
			autoHideDuration={3000}
			onClose={handleClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			sx={{
				'& .MuiSnackbar-root': {
					bottom: { xs: 16, sm: 24 },
					right: { xs: 16, sm: 24 },
				},
			}}
		>
			<Alert
				onClose={handleClose}
				severity={severity}
				variant='filled'
				sx={{
					borderRadius: 2,
					fontWeight: 500,
					boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
				}}
			>
				{message}
			</Alert>
		</Snackbar>
	);
};
