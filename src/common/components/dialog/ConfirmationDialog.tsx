import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	Typography,
} from '@mui/material';

import type { IConfirmationDialogProps } from 'src/common/types/dialogTypes';

export const ConfirmationDialog: React.FC<IConfirmationDialogProps> = ({
	title,
	modalOpen,
	handleModalCLose,
	modalContent,
	handleYes,
	handleNo,
}) => {
	if (!modalOpen) return null;

	return (
		<Dialog
			PaperProps={{
				sx: { borderRadius: 1, width: '450px', padding: 1 },
			}}
			open={modalOpen}
			onClose={handleModalCLose ? handleModalCLose : handleNo}
		>
			<DialogContent>
				<Typography fontSize={'18px'}>{title}</Typography>
				<Box
					sx={{
						borderColor: 'red',
						borderRadius: 1,
						borderStyle: 'dashed',
						borderWidth: '1px',
						padding: 1,
						marginTop: 2,
						backgroundColor: '#fdf7f7',
						alignSelf: 'center',
						textAlign: 'center',
					}}
				>
					<Typography color='text.secondary' fontSize={'12px'}>
						{modalContent}
					</Typography>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button
					variant='contained'
					sx={{ backgroundColor: 'primary.main' }}
					onClick={handleNo}
				>
					No
				</Button>
				<Button onClick={handleYes} color='error' variant='outlined'>
					Yes
				</Button>
			</DialogActions>
		</Dialog>
	);
};
