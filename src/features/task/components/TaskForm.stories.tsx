import { ThemeProvider, createTheme } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { TaskForm } from './TaskForm';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof TaskForm> = {
	title: 'Features/TaskForm',
	component: TaskForm,
	decorators: [
		(Story) => (
			<LocalizationProvider dateAdapter={AdapterDayjs}>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'light' } })}
				>
					<div style={{ maxWidth: '600px', margin: '20px' }}>
						<Story />
					</div>
				</ThemeProvider>
			</LocalizationProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof TaskForm>;

export const CreateMode: Story = {
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
	},
};

export const EditMode: Story = {
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
		initialData: {
			title: 'Update existing task',
			description: 'This is an existing task being edited',
			status: 'in-progress',
			priority: 'high',
			dueDate: new Date(
				Date.now() + 5 * 24 * 60 * 60 * 1000,
			).toISOString(),
		},
		taskId: '1',
	},
};

export const WithLowPriority: Story = {
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
		initialData: {
			title: 'Low priority task',
			description: 'This task has low priority',
			status: 'todo',
			priority: 'low',
			dueDate: new Date(
				Date.now() + 10 * 24 * 60 * 60 * 1000,
			).toISOString(),
		},
	},
};

export const WithCriticalPriority: Story = {
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
		initialData: {
			title: 'Critical priority task',
			description: 'This task has critical priority',
			status: 'todo',
			priority: 'critical',
			dueDate: new Date(
				Date.now() + 1 * 24 * 60 * 60 * 1000,
			).toISOString(),
		},
	},
};

export const CompletedTask: Story = {
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
		initialData: {
			title: 'Completed task',
			description: 'This task is already completed',
			status: 'completed',
			priority: 'medium',
			dueDate: new Date(
				Date.now() - 2 * 24 * 60 * 60 * 1000,
			).toISOString(),
		},
		taskId: '2',
	},
};

export const DarkMode: Story = {
	decorators: [
		(Story) => (
			<LocalizationProvider dateAdapter={AdapterDayjs}>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'dark' } })}
				>
					<div style={{ maxWidth: '600px', margin: '20px' }}>
						<Story />
					</div>
				</ThemeProvider>
			</LocalizationProvider>
		),
	],
	args: {
		onClose: () => {
			console.warn('Form closed');
		},
		initialData: {
			title: 'Task in dark mode',
			description: 'This form is displayed in dark mode',
			status: 'in-progress',
			priority: 'high',
			dueDate: new Date(
				Date.now() + 7 * 24 * 60 * 60 * 1000,
			).toISOString(),
		},
	},
};
