import React, { useState } from 'react';

import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
	Card,
	CardContent,
	Typography,
	Chip,
	Box,
	IconButton,
	Dialog,
	DialogTitle,
	DialogContent,
	useMediaQuery,
} from '@mui/material';

import { ConfirmationDialog } from 'src/common/components/dialog/ConfirmationDialog';
import { OverflowTooltip } from 'src/common/components/tooltip/OverflowTooltip';
import { useSnackbarStore } from 'src/common/store/snackbarStore';
import type { TaskStatus, TaskCardProps } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { formatDate, kebabToTitleCase } from 'src/utils/formatter';

import { getColorByPriority, TaskForm } from './TaskForm';

const statusColors: Record<TaskStatus, 'default' | 'primary' | 'success'> = {
	todo: 'default',
	'in-progress': 'primary',
	completed: 'success',
};

export const TaskCard = ({ task }: TaskCardProps) => {
	const deleteTask = useTaskStore((state) => state.deleteTask);
	const showSnackbar = useSnackbarStore((state) => state.showSnackbar);

	const isSmallScreen = useMediaQuery('(max-width: 425px)');

	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const isOverdue =
		new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0)) &&
		task.status !== 'completed';

	const handleEdit = () => {
		setIsEditDialogOpen(true);
	};

	const handleDelete = () => {
		deleteTask(task.id);
		setIsDeleteDialogOpen(false);
		showSnackbar('Task deleted successfully!', 'success');
	};

	const handleEditDialogClose = () => {
		setIsEditDialogOpen(false);
	};

	const handleDeleteDialogClose = () => {
		setIsDeleteDialogOpen(false);
	};

	return (
		<>
			<Card
				sx={{
					mb: 2,
					borderLeft: `4px solid ${getColorByPriority(task.priority)}`,
					opacity: task.status === 'completed' ? 0.8 : 1,
					borderRadius: 3,
					boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
					transition: 'all 0.3s ease',
					'&:hover': {
						transform: 'translateY(-4px)',
						boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
					},
				}}
			>
				<CardContent>
					<Box
						sx={{
							display: 'flex',
							justifyContent: 'space-between',
							alignItems: 'flex-start',
							gap: 1,
						}}
					>
						<Box sx={{ flex: 1, minWidth: 0 }}>
							<OverflowTooltip text={`Title: ${task.title}`}>
								<Typography
									variant='h6'
									gutterBottom
									sx={{
										textOverflow: 'ellipsis',
										overflow: 'hidden',
										whiteSpace: 'nowrap',
										fontSize: { xs: '1rem', sm: '1.25rem' },
									}}
								>
									{task.title}
								</Typography>
							</OverflowTooltip>

							<OverflowTooltip
								text={`Description: ${task.description}`}
							>
								<Typography
									variant='body2'
									color='text.secondary'
									paragraph
									sx={{
										textOverflow: 'ellipsis',
										overflow: 'hidden',
										whiteSpace: 'nowrap',
										fontSize: {
											xs: '0.875rem',
											sm: '0.875rem',
										},
									}}
								>
									{task.description}
								</Typography>
							</OverflowTooltip>
							<Box
								sx={{
									display: 'flex',
									gap: 1,
									flexWrap: 'wrap',
									mt: 2,
									minHeight: isSmallScreen ? '64px' : 'auto',
									alignContent: isSmallScreen
										? 'flex-end'
										: 'flex-start',
								}}
							>
								<Chip
									label={kebabToTitleCase(task.status)}
									color={statusColors[task.status]}
								/>
								<Chip
									label={kebabToTitleCase(task.priority)}
									sx={{
										backgroundColor: getColorByPriority(
											task.priority,
										),
									}}
								/>
								<Chip
									label={`Due: ${formatDate(task.dueDate)}`}
									variant='outlined'
									color={isOverdue ? 'error' : 'default'}
								/>
							</Box>
						</Box>
						<IconButton
							size='small'
							onClick={handleEdit}
							sx={{
								mt: -1,
								mr: -1,
								transition: 'all 0.2s ease',
								'&:hover': {
									transform: 'scale(1.1)',
									background: 'rgba(99, 102, 241, 0.1)',
								},
							}}
							aria-label='edit task'
						>
							<EditIcon fontSize='small' />
						</IconButton>
						<IconButton
							size='small'
							onClick={() => setIsDeleteDialogOpen(true)}
							sx={{
								mt: -1,
								mr: -1,
								transition: 'all 0.2s ease',
								'&:hover': {
									transform: 'scale(1.1)',
									background: 'rgba(244, 67, 54, 0.1)',
								},
							}}
							aria-label='delete task'
						>
							<DeleteIcon fontSize='small' color='error' />
						</IconButton>
					</Box>
				</CardContent>
			</Card>

			<Dialog
				open={isEditDialogOpen}
				onClose={handleEditDialogClose}
				maxWidth='md'
				fullWidth
				PaperProps={{
					sx: {
						borderRadius: 3,
						boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
					},
				}}
			>
				<DialogTitle
					sx={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						padding: 2,
						background:
							'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
					}}
				>
					Edit Task
					<IconButton
						aria-label='close'
						onClick={handleEditDialogClose}
						sx={{ ml: 'auto' }}
					>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ padding: 1, paddingBottom: 0 }}>
					<TaskForm
						onClose={handleEditDialogClose}
						initialData={{
							title: task.title,
							description: task.description,
							dueDate: task.dueDate,
							status: task.status,
							priority: task.priority,
						}}
						taskId={task.id}
					/>
				</DialogContent>
			</Dialog>

			<ConfirmationDialog
				modalOpen={isDeleteDialogOpen}
				handleModalCLose={handleDeleteDialogClose}
				handleYes={handleDelete}
				handleNo={handleDeleteDialogClose}
				title='Delete this Task ?'
				modalContent='This action cannot be undone.'
			/>
		</>
	);
};
