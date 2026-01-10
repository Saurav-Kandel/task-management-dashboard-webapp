export const localStorage = {
	get: <T>(key: string): T | null => {
		try {
			const item = window.localStorage.getItem(key);
			return item ? (JSON.parse(item) as T) : null;
		} catch {
			return null;
		}
	},
	set: <T>(key: string, value: T): void => {
		try {
			window.localStorage.setItem(key, JSON.stringify(value));
		} catch (error) {
			console.error('Failed to save to localStorage:', error);
		}
	},
	remove: (key: string): void => {
		try {
			window.localStorage.removeItem(key);
		} catch (error) {
			console.error('Failed to remove from localStorage:', error);
		}
	},
};
