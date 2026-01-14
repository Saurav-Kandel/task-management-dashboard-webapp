import { ThemeProvider, createTheme } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import type { Task } from 'src/features/task/domain/types';

import { TaskCard } from './TaskCard';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof TaskCard> = {
	title: 'Features/TaskCard',
	component: TaskCard,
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
type Story = StoryObj<typeof TaskCard>;

const sampleTask: Task = {
	id: '1',
	title: 'Documentation for the new feature',
	description: 'Write documentation for the new feature in google docs',
	status: 'in-progress',
	priority: 'high',
	dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
	createdAt: new Date().toISOString(),
	updatedAt: new Date().toISOString(),
};

export const Default: Story = {
	args: {
		task: sampleTask,
	},
};

export const TodoStatus: Story = {
	args: {
		task: {
			...sampleTask,
			status: 'todo',
			priority: 'medium',
		},
	},
};

export const CompletedStatus: Story = {
	args: {
		task: {
			...sampleTask,
			status: 'completed',
			priority: 'low',
		},
	},
};

export const CriticalPriority: Story = {
	args: {
		task: {
			...sampleTask,
			priority: 'critical',
		},
	},
};

export const OverdueTask: Story = {
	args: {
		task: {
			...sampleTask,
			dueDate: new Date(
				Date.now() - 2 * 24 * 60 * 60 * 1000,
			).toISOString(),
			status: 'todo',
		},
	},
};

export const LongTitle: Story = {
	args: {
		task: {
			...sampleTask,
			title: 'This is a very long task title that should be truncated with ellipsis when it exceeds the available width',
			description:
				'This is also a very long description that should be truncated with ellipsis when it exceeds the available width',
		},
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
		task: sampleTask,
	},
};
