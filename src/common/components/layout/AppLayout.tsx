import { Outlet } from 'react-router-dom';

import { AppHeader } from 'src/common/components/header/AppHeader';

export const AppLayout: React.FC = () => {
	return (
		<>
			<AppHeader />
			<Outlet />
		</>
	);
};
