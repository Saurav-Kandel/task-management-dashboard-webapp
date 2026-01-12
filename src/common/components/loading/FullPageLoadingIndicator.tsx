import { keyframes } from '@emotion/react';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import { Box, Typography, useTheme } from '@mui/material';

import type { IFullPageLoadingIndicatorProps } from 'src/common/types/loadingTypes';

const spinCounterClockwise = keyframes`
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(-360deg);
	}
`;

export const FullPageLoadingIndicator = ({
	loadingMessage = 'Please wait while things are setting up',
}: IFullPageLoadingIndicatorProps) => {
	const theme = useTheme();

	return (
		<Box
			sx={{
				mt: 2,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				width: '100%',
				bgcolor:
					theme.palette.mode === 'dark'
						? 'background.paper'
						: 'white',
				height: '95%',
				borderRadius: '15px',
				p: 4,
			}}
		>
			<Box
				sx={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 2,
				}}
			>
				<RotateLeftIcon
					sx={{
						color: '#A3CFFF',
						width: 60,
						height: 60,
						animation: `${spinCounterClockwise} 1s linear infinite`,
					}}
				/>

				<Typography
					sx={{
						color: '#718096',
						textAlign: 'center',
						fontWeight: 600,
						fontSize: '14px',
						lineHeight: '140%',
						letterSpacing: '0%',
					}}
				>
					{loadingMessage}
				</Typography>
			</Box>
		</Box>
	);
};
