import React, { useState, useEffect } from 'react';

import AddIcon from '@mui/icons-material/Add';
import { Container, Box, Button } from '@mui/material';

import { FullPageLoadingIndicator } from 'src/common/components/loading/FullPageLoadingIndicator';
import { TaskForm } from 'src/features/task/components/TaskForm';
import { TaskList } from 'src/features/task/components/TaskList';
import { useTaskStore } from 'src/features/task/store/taskStore';

export const TaskDashboard: React.FC = () => {
	const [showTaskCreationForm, setShowTaskCreationForm] =
		useState<boolean>(false);
	const [isLoading, setIsLoading] = useState<boolean>(true);

	const loadTasks = useTaskStore((state) => state.loadTasks);

	useEffect(() => {
		loadTasks();

		// Show loader to mimic loading tasks fetch from server
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 1000);

		return () => {
			clearTimeout(timer);
		};
	}, [loadTasks]);

	if (isLoading) {
		return (
			<Container maxWidth='lg' sx={{ py: 10 }}>
				<FullPageLoadingIndicator loadingMessage='Loading tasks...' />
			</Container>
		);
	}

	return (
		<Container maxWidth='lg' sx={{ py: 4 }}>
			<Box
				sx={{
					display: 'flex',
					justifyContent: 'flex-end',
					alignItems: 'center',
					mb: 2,
				}}
			>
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
