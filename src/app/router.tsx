import { createBrowserRouter } from 'react-router-dom';

import { NotFoundPage } from 'src/common/components/error/NotFoundPage';
import { AppLayout } from 'src/common/components/layout/AppLayout';
import { LandingPage } from 'src/features/landing_page/pages/LandingPage';
import { TaskDashboard } from 'src/features/task/pages/TaskDashboard';

export const router = createBrowserRouter([
	{
		element: <AppLayout />,
		children: [
			{
				path: '/',
				element: <LandingPage />,
			},
			{
				path: '/dashboard',
				element: <TaskDashboard />,
			},
			{
				path: '*',
				element: <NotFoundPage />,
			},
		],
	},
]);
