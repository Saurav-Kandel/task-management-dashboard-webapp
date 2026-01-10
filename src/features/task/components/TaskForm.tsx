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

export const TaskForm: React.FC<TaskFormProps> = ({ onClose }) => {
	const addTask = useTaskStore((state) => state.addTask);

	const {
		register,
		handleSubmit,
		control,
		formState: { errors },
		reset,
		watch,
	} = useForm<TaskFormData>({
		resolver: yupResolver(TaskCreateValidationSchema),
		defaultValues: {
			title: '',
			description: '',
			dueDate: getDefaultDueDate(DEFAULT_DUE_AFTER_DAYS),
			status: DEFAULT_STATUS,
			priority: DEFAULT_PRIORITY,
		},
	});

	const priority = watch('priority');

	const onSubmit = (data: TaskFormData) => {
		addTask(data);
		reset();
		onClose();
	};

	return (
		<Card
			sx={{
				mb: 2,
				borderLeft: `4px solid ${getColorByPriority(priority)}`,
				boxShadow: 2,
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
								gap: 1,
								flexWrap: 'wrap',
								mt: 1,
								alignItems: 'center',
							}}
						>
							<FormControl size='small' sx={{ minWidth: 150 }}>
								<InputLabel>Status</InputLabel>
								<Controller
									name='status'
									control={control}
									render={({ field }) => (
										<Select
											{...field}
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
							<FormControl size='small' sx={{ minWidth: 150 }}>
								<InputLabel>Priority</InputLabel>
								<Controller
									name='priority'
									control={control}
									render={({ field }) => (
										<Select
											{...field}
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
											field.onChange(
												newValue
													? newValue
															.startOf('day')
															.toDate()
															.toISOString()
													: '',
											);
										}}
										slotProps={{
											textField: {
												size: 'small',
												error: !!errors.dueDate,
												helperText:
													errors.dueDate?.message,
												sx: { minWidth: 150 },
											},
										}}
										minDate={dayjs()}
									/>
								)}
							/>

							<Box
								sx={{
									display: 'flex',
									gap: 2,
									justifyContent: 'flex-end',
									marginLeft: 'auto',
								}}
							>
								<Button
									type='button'
									variant='outlined'
									color='error'
									onClick={onClose}
								>
									Cancel
								</Button>
								<Button type='submit' variant='contained'>
									Save Task
								</Button>
							</Box>
						</Box>
					</Box>
				</Box>
			</CardContent>
		</Card>
	);
};
