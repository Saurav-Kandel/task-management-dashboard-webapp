import { Outlet } from 'react-router-dom';

import { Box } from '@mui/material';

import { AppHeader } from 'src/common/components/header/AppHeader';

export const AppLayout: React.FC = () => {
	return (
		<Box
			sx={{
				height: '100vh',
				display: 'flex',
				flexDirection: 'column',
				overflow: 'hidden',
			}}
		>
			<AppHeader />
			<Box
				sx={{
					flex: 1,
					overflow: 'auto',
					display: 'flex',
					flexDirection: 'column',
				}}
			>
				<Outlet />
			</Box>
		</Box>
	);
};
