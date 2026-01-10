import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import 'src/styles/App.css';

const router = createBrowserRouter([
	{
		path: '/',
		element: (
			<h2 style={{ textAlign: 'center', marginTop: '100px' }}>
				WebApp Under Construction
			</h2>
		),
	},
]);

function App() {
	return <RouterProvider router={router} />;
}

export default App;
