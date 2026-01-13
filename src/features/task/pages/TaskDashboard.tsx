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
			<Container
				maxWidth='lg'
				sx={{
					py: { xs: 2, sm: 4, md: 10 },
					px: { xs: 1, sm: 2 },
				}}
			>
				<FullPageLoadingIndicator loadingMessage='Loading tasks...' />
			</Container>
		);
	}

	return (
		<Box
			sx={{
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				background:
					'linear-gradient(135deg, rgba(99, 102, 241, 0.03) 0%, rgba(168, 85, 247, 0.03) 100%)',
			}}
		>
			<Container
				maxWidth='lg'
				sx={{
					py: { xs: 2, sm: 3, md: 4 },
					px: { xs: 1, sm: 2 },
					display: 'flex',
					flexDirection: 'column',
					flex: 1,
					minHeight: 0,
				}}
			>
				<Box
					sx={{
						display: 'flex',
						justifyContent: 'flex-end',
						alignItems: 'center',
						mb: { xs: 1.5, sm: 2 },
						flexShrink: 0,
					}}
				>
					{!showTaskCreationForm && (
						<Button
							variant='contained'
							startIcon={<AddIcon />}
							onClick={() => setShowTaskCreationForm(true)}
							sx={{
								minWidth: { xs: '100%', sm: 'auto' },
								borderRadius: 2,
								fontWeight: 600,
								background:
									'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
								boxShadow:
									'0 4px 15px rgba(102, 126, 234, 0.4)',
								transition: 'all 0.3s ease',
								'&:hover': {
									transform: 'translateY(-2px)',
									boxShadow:
										'0 6px 20px rgba(102, 126, 234, 0.6)',
									background:
										'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
								},
							}}
						>
							{'Add New Task'}
						</Button>
					)}
				</Box>

				{showTaskCreationForm && (
					<Box sx={{ flexShrink: 0, mb: { xs: 1.5, sm: 2 } }}>
						<TaskForm
							onClose={() => setShowTaskCreationForm(false)}
						/>
					</Box>
				)}

				<Box
					sx={{
						flex: 1,
						minHeight: 0,
						display: 'flex',
						flexDirection: 'column',
					}}
				>
					<TaskList />
				</Box>
			</Container>
		</Box>
	);
};
