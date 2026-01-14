import { ThemeProvider, createTheme } from '@mui/material';

import { ConfirmationDialog } from './ConfirmationDialog';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof ConfirmationDialog> = {
	title: 'Common/ConfirmationDialog',
	component: ConfirmationDialog,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<Story />
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof ConfirmationDialog>;

export const Default: Story = {
	args: {
		title: 'Confirm Action',
		modalOpen: true,
		modalContent: 'Are you sure you want to proceed with this action?',
		handleYes: () => {
			console.warn('Yes clicked');
		},
		handleNo: () => {
			console.warn('No clicked');
		},
	},
};

export const DarkMode: Story = {
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
				<Story />
			</ThemeProvider>
		),
	],
	args: {
		title: 'Confirm Deletion',
		modalOpen: true,
		modalContent: 'This action cannot be undone. Are you sure?',
		handleYes: () => {
			console.warn('Yes clicked');
		},
		handleNo: () => {
			console.warn('No clicked');
		},
	},
};

export const WithCustomContent: Story = {
	args: {
		title: 'Warning',
		modalOpen: true,
		modalContent: (
			<div>
				<p>This will delete all your tasks.</p>
				<p>This action cannot be undone.</p>
			</div>
		),
		handleYes: () => {
			console.warn('Yes clicked');
		},
		handleNo: () => {
			console.warn('No clicked');
		},
	},
};
