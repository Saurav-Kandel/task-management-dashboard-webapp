import { MemoryRouter, Routes, Route } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material';

import { AppLayout } from './AppLayout';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof AppLayout> = {
	title: 'Common/AppLayout',
	component: AppLayout,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<Story />
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof AppLayout>;

const MockPage = ({ content }: { content: React.ReactNode }) => (
	<div style={{ padding: '20px' }}>{content}</div>
);

export const Default: Story = {
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	render: () => (
		<Routes>
			<Route element={<AppLayout />}>
				<Route
					path='/'
					element={
						<MockPage
							content={
								<>
									<h1>Page Content</h1>
									<p>
										This is the main content area of the
										application.
									</p>
								</>
							}
						/>
					}
				/>
			</Route>
		</Routes>
	),
};
