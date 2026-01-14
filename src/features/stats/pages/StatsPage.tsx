import React, { useEffect, useMemo } from 'react';

import { Container, Typography, Paper, Grid, useTheme } from '@mui/material';
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	ResponsiveContainer,
} from 'recharts';

import { TASK_STATUSES } from 'src/constants/task';
import type { StatusData, PriorityData } from 'src/features/stats/domain/types';
import type { TaskStatus, TaskPriority } from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';

export const StatsPage: React.FC = () => {
	const theme = useTheme();
	const tasks = useTaskStore((state) => state.tasks);
	const loadTasks = useTaskStore((state) => state.loadTasks);

	useEffect(() => {
		loadTasks();
	}, [loadTasks]);

	const statusData: StatusData[] = useMemo(() => {
		const counts: Record<TaskStatus, number> = {
			todo: 0,
			'in-progress': 0,
			completed: 0,
		};

		tasks.forEach((task) => {
			if (task.status in counts) {
				counts[task.status as TaskStatus]++;
			}
		});

		return TASK_STATUSES.map((status) => ({
			status:
				status.charAt(0).toUpperCase() +
				status.slice(1).replace('-', ' '),
			count: counts[status],
		}));
	}, [tasks]);

	const priorityData: PriorityData[] = useMemo(() => {
		const counts: Record<TaskPriority, number> = {
			low: 0,
			medium: 0,
			high: 0,
			critical: 0,
		};

		tasks.forEach((task) => {
			if (task.priority in counts) {
				counts[task.priority as TaskPriority]++;
			}
		});

		return Object.entries(counts).map(([priority, count]) => ({
			priority: priority.charAt(0).toUpperCase() + priority.slice(1),
			count,
		}));
	}, [tasks]);

	const totalTasks = tasks.length;
	const completedTasks = tasks.filter(
		(task) => task.status === 'completed',
	).length;
	const completionRate =
		totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

	return (
		<Container maxWidth='lg' sx={{ py: 4 }}>
			<Typography
				variant='h4'
				component='h1'
				gutterBottom
				sx={{ fontWeight: 700, mb: 4 }}
			>
				Task Statistics
			</Typography>

			{totalTasks === 0 ? (
				<Paper
					sx={{
						p: 4,
						textAlign: 'center',
						backgroundColor:
							theme.palette.mode === 'dark'
								? 'rgba(255, 255, 255, 0.05)'
								: 'rgba(0, 0, 0, 0.02)',
					}}
				>
					<Typography variant='h6' color='text.secondary'>
						No tasks available to display statistics
					</Typography>
				</Paper>
			) : (
				<>
					<Grid container spacing={3} sx={{ mb: 4 }}>
						<Grid size={{ xs: 12, sm: 4 }}>
							<Paper
								sx={{
									p: 3,
									textAlign: 'center',
									backgroundColor:
										theme.palette.mode === 'dark'
											? 'rgba(99, 102, 241, 0.1)'
											: 'rgba(99, 102, 241, 0.05)',
								}}
							>
								<Typography
									variant='h6'
									color='text.secondary'
									gutterBottom
								>
									Total Tasks
								</Typography>
								<Typography
									variant='h3'
									sx={{ fontWeight: 700 }}
								>
									{totalTasks}
								</Typography>
							</Paper>
						</Grid>
						<Grid size={{ xs: 12, sm: 4 }}>
							<Paper
								sx={{
									p: 3,
									textAlign: 'center',
									backgroundColor:
										theme.palette.mode === 'dark'
											? 'rgba(34, 197, 94, 0.1)'
											: 'rgba(34, 197, 94, 0.05)',
								}}
							>
								<Typography
									variant='h6'
									color='text.secondary'
									gutterBottom
								>
									Completed
								</Typography>
								<Typography
									variant='h3'
									sx={{ fontWeight: 700 }}
								>
									{completedTasks}
								</Typography>
							</Paper>
						</Grid>
						<Grid size={{ xs: 12, sm: 4 }}>
							<Paper
								sx={{
									p: 3,
									textAlign: 'center',
									backgroundColor:
										theme.palette.mode === 'dark'
											? 'rgba(168, 85, 247, 0.1)'
											: 'rgba(168, 85, 247, 0.05)',
								}}
							>
								<Typography
									variant='h6'
									color='text.secondary'
									gutterBottom
								>
									Completion Rate
								</Typography>
								<Typography
									variant='h3'
									sx={{ fontWeight: 700 }}
								>
									{completionRate}%
								</Typography>
							</Paper>
						</Grid>
					</Grid>

					<Grid container spacing={3}>
						<Grid size={{ xs: 12, md: 6 }}>
							<Paper
								sx={{
									p: 3,
									backgroundColor:
										theme.palette.mode === 'dark'
											? 'rgba(255, 255, 255, 0.05)'
											: 'rgba(0, 0, 0, 0.02)',
								}}
							>
								<Typography
									variant='h6'
									gutterBottom
									sx={{ fontWeight: 600, mb: 3 }}
								>
									Tasks by Status
								</Typography>
								<ResponsiveContainer width='100%' height={300}>
									<BarChart data={statusData}>
										<CartesianGrid strokeDasharray='3 3' />
										<XAxis dataKey='status' />
										<YAxis />
										<Tooltip />
										<Legend />
										<Bar
											dataKey='count'
											fill={theme.palette.primary.main}
											radius={[8, 8, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</Paper>
						</Grid>
						<Grid size={{ xs: 12, md: 6 }}>
							<Paper
								sx={{
									p: 3,
									backgroundColor:
										theme.palette.mode === 'dark'
											? 'rgba(255, 255, 255, 0.05)'
											: 'rgba(0, 0, 0, 0.02)',
								}}
							>
								<Typography
									variant='h6'
									gutterBottom
									sx={{ fontWeight: 600, mb: 3 }}
								>
									Tasks by Priority
								</Typography>
								<ResponsiveContainer width='100%' height={300}>
									<BarChart data={priorityData}>
										<CartesianGrid strokeDasharray='3 3' />
										<XAxis dataKey='priority' />
										<YAxis />
										<Tooltip />
										<Legend />
										<Bar
											dataKey='count'
											fill={theme.palette.secondary.main}
											radius={[8, 8, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</Paper>
						</Grid>
					</Grid>
				</>
			)}
		</Container>
	);
};
