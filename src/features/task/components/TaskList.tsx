import React, {
	useMemo,
	useState,
	useEffect,
	useCallback,
	useRef,
} from 'react';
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
	useTheme,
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
	const theme = useTheme();
	const containerRef = useRef<HTMLDivElement>(null);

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

	// Reset filters when all tasks are deleted with cleanup
	useEffect(() => {
		if (tasks.length === 0) {
			const defaultFilterState: FilterState = {
				statuses: [],
				sortBy: 'createdAt',
				sortOrder: 'asc',
				searchQuery: '',
			};
			setFilterState(defaultFilterState);
			setSearchQuery('');
		}
	}, [tasks.length]);

	useEffect(() => {
		const updateHeight = () => {
			if (containerRef.current) {
				const containerHeight = containerRef.current.clientHeight;
				// Fetch the filter/search Paper component
				const paperElement = containerRef.current.querySelector(
					'[class*="MuiPaper"]',
				) as HTMLElement;
				const filterBarHeight = paperElement?.offsetHeight || 0;
				// Calculate the available height: container - filter bar - margins
				const margins = isSmallScreen ? 24 : 32;
				const calculatedHeight = Math.max(
					containerHeight - filterBarHeight - margins,
					200,
				);
				setListHeight(calculatedHeight);
			} else {
				// Fallback to window-based calculation
				const offset = window.innerWidth < 600 ? 300 : 280;
				setListHeight(window.innerHeight - offset);
			}
		};

		updateHeight();
		window.addEventListener('resize', updateHeight);
		const resizeObserver = new ResizeObserver(updateHeight);
		if (containerRef.current) {
			resizeObserver.observe(containerRef.current);
		}
		return () => {
			window.removeEventListener('resize', updateHeight);
			resizeObserver.disconnect();
		};
	}, [isSmallScreen]);

	return (
		<Box
			ref={containerRef}
			sx={{
				display: 'flex',
				flexDirection: 'column',
				flex: 1,
				minHeight: 0,
			}}
		>
			<Paper
				sx={{
					p: { xs: 1.5, sm: 2, md: 3 },
					mb: { xs: 2, sm: 2.5, md: 3 },
					borderRadius: 3,
					boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
					background:
						theme.palette.mode === 'dark'
							? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.paper} 100%)`
							: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.95) 100%)',
					backdropFilter: 'blur(10px)',
				}}
			>
				<Box
					sx={{
						display: 'flex',
						flexDirection: { xs: 'column', md: 'row' },
						gap: { xs: 1.5, sm: 2 },
						mb: { xs: 1.5, sm: 2 },
					}}
				>
					<TextField
						fullWidth
						label='Search tasks'
						value={searchQuery}
						onChange={handleSearchInputChange}
						placeholder='Search by title or description...'
						sx={{
							flex: { md: 2 },
							'& .MuiOutlinedInput-root': {
								borderRadius: 2,
								transition: 'all 0.3s ease',
								'&:hover': {
									transform: 'translateY(-2px)',
								},
							},
						}}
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
						py: { xs: 4, sm: 6, md: 8 },
						px: { xs: 1, sm: 2 },
						borderRadius: 3,
						background:
							theme.palette.mode === 'dark'
								? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${theme.palette.background.default} 100%)`
								: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)',
					}}
				>
					<Typography
						variant='h6'
						color='text.secondary'
						sx={{ fontWeight: 600, mb: 1 }}
					>
						No tasks found
					</Typography>
					<Typography
						variant='body2'
						color='text.secondary'
						sx={{ mt: 1, fontSize: '0.95rem' }}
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
						flex: 1,
						minHeight: 0,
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
