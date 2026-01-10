import React from 'react';

import {
	Card,
	CardContent,
	Typography,
	Chip,
	Box,
	useMediaQuery,
} from '@mui/material';

import { OverflowTooltip } from 'src/common/components/OverflowTooltip';
import type { TaskStatus, TaskCardProps } from 'src/features/task/domain/types';
import { formatDate, kebabToTitleCase } from 'src/utils/formatter';

import { getColorByPriority } from './TaskForm';

const statusColors: Record<TaskStatus, 'default' | 'primary' | 'success'> = {
	todo: 'default',
	'in-progress': 'primary',
	completed: 'success',
};

export const TaskCard = ({ task }: TaskCardProps) => {
	const isSmallScreen = useMediaQuery('(max-width: 374px)');
	const isOverdue =
		new Date(task.dueDate) < new Date() && task.status !== 'completed';

	return (
		<Card
			sx={{
				mb: 2,
				borderLeft: `4px solid ${getColorByPriority(task.priority)}`,
				opacity: task.status === 'completed' ? 0.8 : 1,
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
									mr: isSmallScreen ? 5 : 0,
								}}
							/>
							<Chip
								label={`Due: ${formatDate(task.dueDate)}`}
								variant='outlined'
								color={isOverdue ? 'error' : 'default'}
							/>
						</Box>
					</Box>
				</Box>
			</CardContent>
		</Card>
	);
};
