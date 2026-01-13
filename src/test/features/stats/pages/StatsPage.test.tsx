import React from 'react';

import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { StatsPage } from 'src/features/stats/pages/StatsPage';
import { useTaskStore } from 'src/features/task/store/taskStore';

vi.mock('src/features/task/store/taskStore', () => ({
	useTaskStore: vi.fn(),
}));
vi.mock('recharts', () => ({
	BarChart: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='bar-chart'>{children}</div>
	),
	Bar: () => <div data-testid='bar' />,
	XAxis: () => <div data-testid='x-axis' />,
	YAxis: () => <div data-testid='y-axis' />,
	CartesianGrid: () => <div data-testid='cartesian-grid' />,
	Tooltip: () => <div data-testid='tooltip' />,
	Legend: () => <div data-testid='legend' />,
	ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='responsive-container'>{children}</div>
	),
}));

describe('StatsPage', () => {
	const renderStatsPage = (themeMode: 'light' | 'dark' = 'light') => {
		return render(
			<ThemeProvider
				theme={createTheme({ palette: { mode: themeMode } })}
			>
				<StatsPage />
			</ThemeProvider>,
		);
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	const setupMockTasks = (tasks: unknown[]) => {
		const mockLoadTasks = vi.fn();
		vi.mocked(useTaskStore).mockImplementation((selector) => {
			if (selector) {
				return selector({
					tasks,
					loadTasks: mockLoadTasks,
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any);
			}
			return { tasks, loadTasks: mockLoadTasks };
		});
	};

	it('should render page title', () => {
		setupMockTasks([]);
		renderStatsPage();
		expect(screen.getByText('Task Statistics')).toBeInTheDocument();
	});

	it('should display empty state when no tasks', () => {
		setupMockTasks([]);
		renderStatsPage();
		expect(
			screen.getByText('No tasks available to display statistics'),
		).toBeInTheDocument();
	});

	it('should display total tasks count', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
			{
				id: '2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'completed' as const,
				priority: 'high' as const,
				dueDate: '2026-01-21',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Total Tasks')).toBeInTheDocument();
		expect(screen.getByText('2')).toBeInTheDocument();
	});

	it('should display completed tasks count', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'completed' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
			{
				id: '2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'in-progress' as const,
				priority: 'high' as const,
				dueDate: '2026-01-21',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Completed')).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();
	});

	it('should display completion rate', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'completed' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
			{
				id: '2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'todo' as const,
				priority: 'high' as const,
				dueDate: '2026-01-21',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Completion Rate')).toBeInTheDocument();
		expect(screen.getByText('50%')).toBeInTheDocument();
	});

	it('should display charts when tasks exist', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Tasks by Status')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Priority')).toBeInTheDocument();
		expect(screen.getAllByTestId('bar-chart')).toHaveLength(2);
	});

	it('should render with dark theme', () => {
		setupMockTasks([]);
		renderStatsPage('dark');
		expect(screen.getByText('Task Statistics')).toBeInTheDocument();
	});

	it('should render with light theme', () => {
		setupMockTasks([]);
		renderStatsPage('light');
		expect(screen.getByText('Task Statistics')).toBeInTheDocument();
	});

	it('should display stats with all task statuses', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
			{
				id: '2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'in-progress' as const,
				priority: 'medium' as const,
				dueDate: '2026-01-21',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			},
			{
				id: '3',
				title: 'Task 3',
				description: 'Description 3',
				status: 'completed' as const,
				priority: 'high' as const,
				dueDate: '2026-01-22',
				createdAt: '2026-01-17T10:00:00Z',
				updatedAt: '2026-01-17T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Total Tasks')).toBeInTheDocument();
		expect(screen.getByText('3')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Status')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Priority')).toBeInTheDocument();
	});

	it('should display stats with all task priorities', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'todo' as const,
				priority: 'low' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
			{
				id: '2',
				title: 'Task 2',
				description: 'Description 2',
				status: 'todo' as const,
				priority: 'medium' as const,
				dueDate: '2026-01-21',
				createdAt: '2026-01-16T10:00:00Z',
				updatedAt: '2026-01-16T10:00:00Z',
			},
			{
				id: '3',
				title: 'Task 3',
				description: 'Description 3',
				status: 'todo' as const,
				priority: 'high' as const,
				dueDate: '2026-01-22',
				createdAt: '2026-01-17T10:00:00Z',
				updatedAt: '2026-01-17T10:00:00Z',
			},
			{
				id: '4',
				title: 'Task 4',
				description: 'Description 4',
				status: 'todo' as const,
				priority: 'critical' as const,
				dueDate: '2026-01-23',
				createdAt: '2026-01-18T10:00:00Z',
				updatedAt: '2026-01-18T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage();
		expect(screen.getByText('Total Tasks')).toBeInTheDocument();
		expect(screen.getByText('4')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Priority')).toBeInTheDocument();
	});

	it('should render stats cards and charts with dark theme', () => {
		const mockTasks = [
			{
				id: '1',
				title: 'Task 1',
				description: 'Description 1',
				status: 'completed' as const,
				priority: 'high' as const,
				dueDate: '2026-01-20',
				createdAt: '2026-01-15T10:00:00Z',
				updatedAt: '2026-01-15T10:00:00Z',
			},
		];
		setupMockTasks(mockTasks);
		renderStatsPage('dark');
		expect(screen.getByText('Task Statistics')).toBeInTheDocument();
		expect(screen.getByText('Total Tasks')).toBeInTheDocument();
		expect(screen.getByText('Completed')).toBeInTheDocument();
		expect(screen.getByText('Completion Rate')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Status')).toBeInTheDocument();
		expect(screen.getByText('Tasks by Priority')).toBeInTheDocument();
	});
});
