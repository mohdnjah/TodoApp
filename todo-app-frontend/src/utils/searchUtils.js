/**
 * Search and filter utility functions
 */

/**
 * Filters tasks based on search query (searches title and description)
 * @param {Array} tasks - Array of tasks
 * @param {string} searchQuery - Search query string
 * @returns {Array} Filtered tasks
 */
export const searchTasks = (tasks, searchQuery) => {
  if (!searchQuery || !searchQuery.trim()) {
    return tasks;
  }

  const query = searchQuery.toLowerCase().trim();
  return tasks.filter(task => {
    const titleMatch = task.title?.toLowerCase().includes(query) || false;
    const descriptionMatch = task.description?.toLowerCase().includes(query) || false;
    return titleMatch || descriptionMatch;
  });
};

/**
 * Filters tasks based on status
 * @param {Array} tasks - Array of tasks
 * @param {string|null} statusFilter - Status to filter by (null = all)
 * @returns {Array} Filtered tasks
 */
export const filterByStatus = (tasks, statusFilter) => {
  if (!statusFilter || statusFilter === 'All') {
    return tasks;
  }
  return tasks.filter(task => task.status === statusFilter);
};

/**
 * Filters tasks based on priority
 * @param {Array} tasks - Array of tasks
 * @param {string|null} priorityFilter - Priority to filter by (null = all)
 * @returns {Array} Filtered tasks
 */
export const filterByPriority = (tasks, priorityFilter) => {
  if (!priorityFilter || priorityFilter === 'All') {
    return tasks;
  }
  return tasks.filter(task => task.priority === priorityFilter);
};

/**
 * Filters tasks based on date range
 * @param {Array} tasks - Array of tasks
 * @param {string|null} dateFilter - Date filter type ('today', 'thisWeek', 'overdue', 'noDueDate', null)
 * @returns {Array} Filtered tasks
 */
export const filterByDate = (tasks, dateFilter) => {
  if (!dateFilter || dateFilter === 'all') {
    return tasks;
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  switch (dateFilter) {
    case 'today':
      return tasks.filter(task => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate.getTime() === now.getTime();
      });

    case 'thisWeek':
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() + 7);
      return tasks.filter(task => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate >= now && dueDate < weekEnd;
      });

    case 'overdue':
      return tasks.filter(task => {
        if (!task.dueDate || task.status === 'Completed') return false;
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate < now;
      });

    case 'noDueDate':
      return tasks.filter(task => !task.dueDate);

    default:
      return tasks;
  }
};

/**
 * Applies all filters to tasks
 * @param {Array} tasks - Array of tasks
 * @param {Object} filters - Filter object containing searchQuery, statusFilter, priorityFilter, dateFilter
 * @returns {Array} Filtered tasks
 */
export const applyAllFilters = (tasks, filters) => {
  let result = [...tasks];

  // Apply search
  if (filters.searchQuery) {
    result = searchTasks(result, filters.searchQuery);
  }

  // Apply status filter
  if (filters.statusFilter) {
    result = filterByStatus(result, filters.statusFilter);
  }

  // Apply priority filter
  if (filters.priorityFilter) {
    result = filterByPriority(result, filters.priorityFilter);
  }

  // Apply date filter
  if (filters.dateFilter) {
    result = filterByDate(result, filters.dateFilter);
  }

  return result;
};

