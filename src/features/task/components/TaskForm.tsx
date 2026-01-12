import { useForm, Controller } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup';
import {
	Card,
	CardContent,
	TextField,
	Button,
	Box,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';

import { useSnackbarStore } from 'src/common/store/snackbarStore';
import {
	DEFAULT_DUE_AFTER_DAYS,
	DEFAULT_PRIORITY,
	DEFAULT_STATUS,
	TASK_PRIORITIES,
	TASK_STATUSES,
} from 'src/constants/task';
import type {
	TaskFormData,
	TaskFormProps,
	TaskPriority,
} from 'src/features/task/domain/types';
import { TaskCreateValidationSchema } from 'src/features/task/domain/validation';
import { useTaskStore } from 'src/features/task/store/taskStore';
import { kebabToTitleCase } from 'src/utils/formatter';
import { getDefaultDueDate } from 'src/utils/task';

export const getColorByPriority = (priority: TaskPriority): string => {
	switch (priority) {
		case 'critical':
			return '#cf3638';
		case 'high':
			return '#f44336';
		case 'medium':
			return '#ff9800';
		case 'low':
			return '#2196f3';
		default:
			return '#2196f3';
	}
};

export const TaskForm: React.FC<TaskFormProps> = ({
	onClose,
	initialData,
	taskId,
}) => {
	const addTask = useTaskStore((state) => state.addTask);
	const updateTask = useTaskStore((state) => state.updateTask);
	const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
	const isEditMode = !!initialData && !!taskId;

	const {
		register,
		handleSubmit,
		control,
		formState: { errors },
		reset,
		watch,
	} = useForm<TaskFormData>({
		resolver: yupResolver(TaskCreateValidationSchema),
		defaultValues: initialData || {
			title: '',
			description: '',
			dueDate: getDefaultDueDate(DEFAULT_DUE_AFTER_DAYS),
			status: DEFAULT_STATUS,
			priority: DEFAULT_PRIORITY,
		},
	});

	const priority = watch('priority');

	const onSubmit = (data: TaskFormData) => {
		if (isEditMode && taskId) {
			updateTask(taskId, data);
			showSnackbar('Task updated successfully!', 'success');
		} else {
			addTask(data);
			reset();
			showSnackbar('Task created successfully!', 'success');
		}
		onClose();
	};

	return (
		<Card
			sx={{
				mb: 2,
				borderLeft: `4px solid ${getColorByPriority(priority)}`,
				boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
				borderRadius: 3,
				transition: 'all 0.3s ease',
				'&:hover': {
					boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
				},
			}}
		>
			<CardContent>
				<Box component='form' onSubmit={handleSubmit(onSubmit)}>
					<Box
						sx={{
							display: 'flex',
							flexDirection: 'column',
							gap: 2,
						}}
					>
						<TextField
							fullWidth
							placeholder='What needs to be done?'
							{...register('title')}
							error={!!errors.title}
							helperText={errors.title?.message}
							variant='standard'
							autoFocus
							sx={{
								'& .MuiInput-input': {
									fontSize: { xs: '1rem', sm: '1.25rem' },
									fontWeight: 500,
								},
								'& .MuiInput-underline:before': {
									borderBottomColor:
										'rgba(99, 102, 241, 0.2)',
								},
								'& .MuiInput-underline:hover:before': {
									borderBottomColor:
										'rgba(99, 102, 241, 0.4)',
								},
							}}
						/>
						<TextField
							fullWidth
							placeholder='Description...'
							multiline
							rows={3}
							{...register('description')}
							error={!!errors.description}
							helperText={errors.description?.message}
							variant='standard'
							sx={{
								'& .MuiInput-input': {
									fontSize: {
										xs: '0.875rem',
										sm: '1rem',
									},
								},
							}}
						/>
						<Box
							sx={{
								display: 'flex',
								flexDirection: { xs: 'column', sm: 'row' },
								gap: 1,
								flexWrap: 'wrap',
								mt: 1,
								alignItems: { xs: 'stretch', sm: 'center' },
							}}
						>
							<FormControl
								size='small'
								sx={{ minWidth: { xs: '100%', sm: 150 } }}
							>
								<InputLabel id='status-label'>
									Status
								</InputLabel>
								<Controller
									name='status'
									control={control}
									render={({ field }) => (
										<Select
											{...field}
											labelId='status-label'
											label='Status'
											error={!!errors.status}
										>
											{TASK_STATUSES.map((status) => (
												<MenuItem
													key={status}
													value={status}
												>
													{kebabToTitleCase(status)}
												</MenuItem>
											))}
										</Select>
									)}
								/>
							</FormControl>
							<FormControl
								size='small'
								sx={{ minWidth: { xs: '100%', sm: 150 } }}
							>
								<InputLabel id='priority-label'>
									Priority
								</InputLabel>
								<Controller
									name='priority'
									control={control}
									render={({ field }) => (
										<Select
											{...field}
											labelId='priority-label'
											label='Priority'
											error={!!errors.priority}
										>
											{TASK_PRIORITIES.map((priority) => (
												<MenuItem
													key={priority}
													value={priority}
												>
													{kebabToTitleCase(priority)}
												</MenuItem>
											))}
										</Select>
									)}
								/>
							</FormControl>
							<Controller
								name='dueDate'
								control={control}
								render={({ field }) => (
									<DatePicker
										label='Due Date'
										value={
											field.value
												? dayjs(field.value)
												: null
										}
										onChange={(newValue: Dayjs | null) => {
											if (!newValue) {
												field.onChange('');
												return;
											}
											const date = newValue
												.startOf('day')
												.toDate();
											date.setHours(0, 0, 0, 0);
											field.onChange(date.toISOString());
										}}
										slotProps={{
											textField: {
												size: 'small',
												error: !!errors.dueDate,
												helperText:
													errors.dueDate?.message,
												sx: {
													minWidth: {
														xs: '100%',
														sm: 150,
													},
													width: {
														xs: '100%',
														sm: 'auto',
													},
												},
											},
										}}
										minDate={
											initialData &&
											dayjs(initialData.dueDate).isBefore(
												dayjs(),
											)
												? undefined
												: dayjs()
										}
									/>
								)}
							/>

							<Box
								sx={{
									display: 'flex',
									flexDirection: { xs: 'column', sm: 'row' },
									gap: { xs: 1, sm: 2 },
									justifyContent: 'flex-end',
									marginLeft: 'auto',
									marginTop: { xs: 2, sm: 0 },
									width: { xs: '100%', sm: 'auto' },
								}}
							>
								<Button
									type='button'
									variant='outlined'
									color='error'
									onClick={onClose}
									sx={{ width: { xs: '100%', sm: 'auto' } }}
								>
									Cancel
								</Button>
								<Button
									type='submit'
									variant='contained'
									sx={{
										width: { xs: '100%', sm: 'auto' },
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
									{isEditMode ? 'Update Task' : 'Save Task'}
								</Button>
							</Box>
						</Box>
					</Box>
				</Box>
			</CardContent>
		</Card>
	);
};
