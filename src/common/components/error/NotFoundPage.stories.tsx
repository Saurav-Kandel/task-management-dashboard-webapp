import { MemoryRouter } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';

import { NotFoundPage } from './NotFoundPage';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof NotFoundPage> = {
	title: 'Common/NotFoundPage',
	component: NotFoundPage,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<Story />
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof NotFoundPage>;

export const Default: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	render: () => <NotFoundPage />,
};

export const DarkMode: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter>
				<ThemeProvider
					theme={createTheme({ palette: { mode: 'dark' } })}
				>
					<Story />
				</ThemeProvider>
			</MemoryRouter>
		),
	],
	render: () => <NotFoundPage />,
};
