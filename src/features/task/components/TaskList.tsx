import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { FixedSizeList as List } from 'react-window';

import {
	Box,
	TextField,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	Chip,
	OutlinedInput,
	type SelectChangeEvent,
	Typography,
	Paper,
	useMediaQuery,
} from '@mui/material';

import { TASK_STATUSES } from 'src/constants/task';
import { TaskCard } from 'src/features/task/components/TaskCard';
import type {
	FilterState,
	SortOption,
	SortOrder,
	Task,
	TaskStatus,
} from 'src/features/task/domain/types';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { kebabToTitleCase } from 'src/utils/formatter';
import { getFilterState, saveFilterState } from 'src/utils/storage';
import { filterTasksByStatus, searchTasks, sortTasks } from 'src/utils/task';

const VirtualizedTaskItem: React.FC<{
	index: number;
	style: React.CSSProperties;
	data: Task[];
}> = ({ index, style, data }) => {
	const task = data[index];

	if (!task) return null;

	return (
		<Box style={style}>
			<TaskCard task={task} />
		</Box>
	);
};

export const TaskList: React.FC = () => {
	const tasks = useTaskStore((state) => state.tasks);

	const isSmallScreen = useMediaQuery('(max-width: 425px)');
	const itemHeight = isSmallScreen ? 185 : 160;

	const [listHeight, setListHeight] = useState(600);
	const [filterState, setFilterState] = useState<FilterState>(() => {
		const saved = getFilterState();
		return (
			saved || {
				statuses: [],
				sortBy: 'createdAt',
				sortOrder: 'asc',
				searchQuery: '',
			}
		);
	});
	const [searchQuery, setSearchQuery] = useState<string>(
		filterState.searchQuery,
	);

	const filteredAndSortedTasks = useMemo(() => {
		let result = [...tasks];

		result = filterTasksByStatus(result, filterState.statuses);
		result = searchTasks(result, filterState.searchQuery);
		result = sortTasks(result, filterState.sortBy, filterState.sortOrder);

		return result;
	}, [tasks, filterState]);

	const handleStatusChange = useCallback(
		(event: SelectChangeEvent<TaskStatus[]>) => {
			const value = event.target.value;
			setFilterState((prev) => ({
				...prev,
				statuses:
					typeof value === 'string' ? [value as TaskStatus] : value,
			}));
		},
		[],
	);

	const handleSortChange = useCallback(
		(event: SelectChangeEvent<SortOption>) => {
			setFilterState((prev) => ({
				...prev,
				sortBy: event.target.value as SortOption,
			}));
		},
		[],
	);

	const handleSortOrderChange = useCallback(
		(event: SelectChangeEvent<SortOrder>) => {
			setFilterState((prev) => ({
				...prev,
				sortOrder: event.target.value as SortOrder,
			}));
		},
		[],
	);

	const handleSearchInputChange = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[],
	);

	const debouncedSearch = useCallback((value: string) => {
		setFilterState((prev) => ({
			...prev,
			searchQuery: value,
		}));
	}, []);

	useEffect(() => {
		const timer = setTimeout(() => {
			debouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(timer);
	}, [searchQuery, debouncedSearch]);

	useEffect(() => {
		saveFilterState(filterState);
	}, [filterState]);

	useEffect(() => {
		const updateHeight = () => {
			const offset = window.innerWidth < 600 ? 300 : 260;
			setListHeight(window.innerHeight - offset);
		};

		updateHeight();
		window.addEventListener('resize', updateHeight);
		return () => window.removeEventListener('resize', updateHeight);
	}, []);

	return (
		<Box>
			<Paper sx={{ p: 2, mb: 3 }}>
				<Box
					sx={{
						display: 'flex',
						flexDirection: { xs: 'column', md: 'row' },
						gap: 2,
						mb: 2,
					}}
				>
					<TextField
						fullWidth
						label='Search tasks'
						value={searchQuery}
						onChange={handleSearchInputChange}
						placeholder='Search by title or description...'
						sx={{ flex: { md: 2 } }}
					/>
					<FormControl sx={{ minWidth: { xs: '100%', md: 200 } }}>
						<InputLabel id='filter-status-label'>
							Filter by Status
						</InputLabel>
						<Select
							labelId='filter-status-label'
							data-testid='filter-status-select'
							multiple
							value={filterState.statuses}
							onChange={handleStatusChange}
							input={<OutlinedInput label='Filter by Status' />}
							renderValue={(selected) => {
								return (
									<Box
										sx={{
											display: 'flex',
											flexWrap: 'wrap',
											gap: 0.5,
										}}
									>
										{selected.map((value) => (
											<Chip
												key={value}
												label={kebabToTitleCase(value)}
												size='small'
											/>
										))}
									</Box>
								);
							}}
							MenuProps={{
								PaperProps: {
									sx: {
										'& .MuiMenuItem-root.Mui-selected': {
											backgroundColor: 'lightgray',
											'&:hover': {
												backgroundColor: 'lightblue',
											},
											borderBottom: '1px solid black',
										},
										'& .MuiMenuItem-root:hover': {
											backgroundColor: 'lightblue',
										},
									},
								},
							}}
						>
							{TASK_STATUSES.map((status) => (
								<MenuItem
									key={status}
									value={status}
									data-testid={`filter-status-${status}`}
								>
									{kebabToTitleCase(status)}
								</MenuItem>
							))}
						</Select>
					</FormControl>
					<FormControl sx={{ minWidth: { xs: '100%', md: 200 } }}>
						<InputLabel id='sort-by-label'>Sort by</InputLabel>
						<Select
							labelId='sort-by-label'
							data-testid='sort-by-select'
							value={filterState.sortBy}
							onChange={handleSortChange}
							label='Sort by'
							MenuProps={{
								PaperProps: {
									sx: {
										'& .MuiMenuItem-root.Mui-selected': {
											backgroundColor: 'lightgray',
											'&:hover': {
												backgroundColor: 'lightblue',
											},
										},
										'& .MuiMenuItem-root:hover': {
											backgroundColor: 'lightblue',
										},
									},
								},
							}}
						>
							<MenuItem
								value='dueDate'
								data-testid='sort-by-dueDate'
							>
								Due Date
							</MenuItem>
							<MenuItem
								value='priority'
								data-testid='sort-by-priority'
							>
								Priority
							</MenuItem>
							<MenuItem
								value='createdAt'
								data-testid='sort-by-createdAt'
							>
								Creation Date
							</MenuItem>
						</Select>
					</FormControl>
					<FormControl sx={{ minWidth: { xs: '100%', md: 150 } }}>
						<InputLabel id='sort-order-label'>Order</InputLabel>
						<Select
							labelId='sort-order-label'
							data-testid='sort-order-select'
							value={filterState.sortOrder}
							onChange={handleSortOrderChange}
							label='Order'
							MenuProps={{
								PaperProps: {
									sx: {
										'& .MuiMenuItem-root.Mui-selected': {
											backgroundColor: 'lightgray',
											'&:hover': {
												backgroundColor: 'lightblue',
											},
										},
										'& .MuiMenuItem-root:hover': {
											backgroundColor: 'lightblue',
										},
									},
								},
							}}
						>
							<MenuItem value='asc' data-testid='sort-order-asc'>
								Ascending
							</MenuItem>
							<MenuItem
								value='desc'
								data-testid='sort-order-desc'
							>
								Descending
							</MenuItem>
						</Select>
					</FormControl>
				</Box>
			</Paper>

			{filteredAndSortedTasks.length === 0 ? (
				<Box
					sx={{
						textAlign: 'center',
						py: 8,
						px: 2,
					}}
				>
					<Typography variant='h6' color='text.secondary'>
						No tasks found
					</Typography>
					<Typography
						variant='body2'
						color='text.secondary'
						sx={{ mt: 1 }}
					>
						{tasks.length === 0
							? 'Create your first task to get started!'
							: 'Try adjusting your filters or search query.'}
					</Typography>
				</Box>
			) : (
				<Box
					sx={{
						width: '100%',
						'& > div': {
							width: '100% !important',
						},
					}}
				>
					<List
						height={listHeight}
						itemCount={filteredAndSortedTasks.length}
						itemSize={itemHeight}
						itemData={filteredAndSortedTasks}
						width='100%'
					>
						{VirtualizedTaskItem}
					</List>
				</Box>
			)}
		</Box>
	);
};
