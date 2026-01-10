import React, { useState, useEffect } from 'react';

import AddIcon from '@mui/icons-material/Add';
import { Container, Box, Button, Typography } from '@mui/material';

import { TaskForm } from 'src/features/task/components/TaskForm';
import { TaskList } from 'src/features/task/components/TaskList';
import { useTaskStore } from 'src/features/task/store/taskStore';

export const TaskDashboard: React.FC = () => {
	const [showTaskCreationForm, setShowTaskCreationForm] =
		useState<boolean>(false);

	const loadTasks = useTaskStore((state) => state.loadTasks);

	useEffect(() => {
		loadTasks();
	}, [loadTasks]);

	return (
		<Container maxWidth='lg' sx={{ py: 4 }}>
			<Box
				sx={{
					mb: 4,
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					flexWrap: 'wrap',
					gap: 2,
				}}
			>
				<Typography variant='h4' component='h1'>
					Task Management Dashboard
				</Typography>
				{!showTaskCreationForm && (
					<Button
						variant='contained'
						startIcon={<AddIcon />}
						onClick={() => setShowTaskCreationForm(true)}
						sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
					>
						{'Add New Task'}
					</Button>
				)}
			</Box>

			{showTaskCreationForm && (
				<TaskForm onClose={() => setShowTaskCreationForm(false)} />
			)}

			<TaskList />
		</Container>
	);
};
