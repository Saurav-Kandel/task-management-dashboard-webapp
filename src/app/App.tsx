import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { TaskDashboard } from 'src/features/task/pages/TaskDashboard';

import 'src/styles/App.css';

const router = createBrowserRouter([
	{
		path: '/',
		element: <TaskDashboard />,
	},
]);

function App() {
	return (
		<LocalizationProvider dateAdapter={AdapterDayjs}>
			<RouterProvider router={router} />
		</LocalizationProvider>
	);
}

export default App;
