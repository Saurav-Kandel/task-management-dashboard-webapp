import { ThemeProvider, createTheme } from '@mui/material';

import { useSnackbarStore } from 'src/common/store/snackbarStore';

import { AppSnackbar } from './AppSnackbar';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof AppSnackbar> = {
	title: 'Common/AppSnackbar',
	component: AppSnackbar,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<Story />
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof AppSnackbar>;

export const Success: Story = {
	render: () => {
		const { showSnackbar } = useSnackbarStore.getState();
		showSnackbar('Task created successfully!', 'success');
		return <AppSnackbar />;
	},
};

export const Error: Story = {
	render: () => {
		const { showSnackbar } = useSnackbarStore.getState();
		showSnackbar('Failed to delete task', 'error');
		return <AppSnackbar />;
	},
};

export const Warning: Story = {
	render: () => {
		const { showSnackbar } = useSnackbarStore.getState();
		showSnackbar('Please review your input', 'warning');
		return <AppSnackbar />;
	},
};

export const Info: Story = {
	render: () => {
		const { showSnackbar } = useSnackbarStore.getState();
		showSnackbar(
			'Tasks prepared for export as JSON/CSV successfully!',
			'info',
		);
		return <AppSnackbar />;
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
	render: () => {
		const { showSnackbar } = useSnackbarStore.getState();
		showSnackbar('Task updated successfully!', 'success');
		return <AppSnackbar />;
	},
};
