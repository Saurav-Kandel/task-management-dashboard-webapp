import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';

import { AppHeader } from './AppHeader';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof AppHeader> = {
	title: 'Common/AppHeader',
	component: AppHeader,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<Story />
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof AppHeader>;

export const OnDashboard: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter initialEntries={['/dashboard']}>
				<Story />
			</MemoryRouter>
		),
	],
	render: () => <AppHeader />,
};

export const OnStatsPage: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter initialEntries={['/stats']}>
				<Story />
			</MemoryRouter>
		),
	],
	render: () => <AppHeader />,
};

export const OnLandingPage: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter initialEntries={['/']}>
				<Story />
			</MemoryRouter>
		),
	],
	render: () => <AppHeader />,
};
