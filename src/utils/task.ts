export const generateTaskId = (): string => {
	return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const getDefaultDueDate = (daysAfter: number = 7): string => {
	const date = new Date();
	date.setDate(date.getDate() + daysAfter);
	return date.toISOString().split('T')[0];
};
