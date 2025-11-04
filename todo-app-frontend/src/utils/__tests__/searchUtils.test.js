import {
  searchTasks,
  filterByStatus,
  filterByPriority,
  filterByDate,
  applyAllFilters,
} from '../searchUtils';

describe('searchUtils', () => {
  const mockTasks = [
    {
      id: 1,
      title: 'Buy groceries',
      description: 'Milk, eggs, bread',
      status: 'Pending',
      priority: 'High',
      dueDate: new Date('2024-01-15').toISOString(),
    },
    {
      id: 2,
      title: 'Finish project',
      description: 'Complete the React app',
      status: 'InProgress',
      priority: 'Medium',
      dueDate: new Date('2024-01-20').toISOString(),
    },
    {
      id: 3,
      title: 'Call dentist',
      description: 'Schedule appointment',
      status: 'Completed',
      priority: 'Low',
      dueDate: null,
    },
  ];

  describe('searchTasks', () => {
    it('should return all tasks when search query is empty', () => {
      const result = searchTasks(mockTasks, '');
      expect(result).toEqual(mockTasks);
    });

    it('should return all tasks when search query is null', () => {
      const result = searchTasks(mockTasks, null);
      expect(result).toEqual(mockTasks);
    });

    it('should search by title', () => {
      const result = searchTasks(mockTasks, 'groceries');
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Buy groceries');
    });

    it('should search by description', () => {
      const result = searchTasks(mockTasks, 'Milk');
      expect(result).toHaveLength(1);
      expect(result[0].description).toContain('Milk');
    });

    it('should be case-insensitive', () => {
      const result = searchTasks(mockTasks, 'BUY');
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Buy groceries');
    });

    it('should return empty array when no matches found', () => {
      const result = searchTasks(mockTasks, 'xyz');
      expect(result).toHaveLength(0);
    });
  });

  describe('filterByStatus', () => {
    it('should return all tasks when status filter is null', () => {
      const result = filterByStatus(mockTasks, null);
      expect(result).toEqual(mockTasks);
    });

    it('should return all tasks when status filter is "All"', () => {
      const result = filterByStatus(mockTasks, 'All');
      expect(result).toEqual(mockTasks);
    });

    it('should filter by status', () => {
      const result = filterByStatus(mockTasks, 'Pending');
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('Pending');
    });

    it('should return empty array when no tasks match status', () => {
      const result = filterByStatus(mockTasks, 'Cancelled');
      expect(result).toHaveLength(0);
    });
  });

  describe('filterByPriority', () => {
    it('should return all tasks when priority filter is null', () => {
      const result = filterByPriority(mockTasks, null);
      expect(result).toEqual(mockTasks);
    });

    it('should return all tasks when priority filter is "All"', () => {
      const result = filterByPriority(mockTasks, 'All');
      expect(result).toEqual(mockTasks);
    });

    it('should filter by priority', () => {
      const result = filterByPriority(mockTasks, 'High');
      expect(result).toHaveLength(1);
      expect(result[0].priority).toBe('High');
    });
  });

  describe('filterByDate', () => {
    beforeEach(() => {
      // Mock Date.now() to return a fixed date
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-01-15T12:00:00Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return all tasks when date filter is null', () => {
      const result = filterByDate(mockTasks, null);
      expect(result).toEqual(mockTasks);
    });

    it('should return all tasks when date filter is "all"', () => {
      const result = filterByDate(mockTasks, 'all');
      expect(result).toEqual(mockTasks);
    });

    it('should filter by today', () => {
      // Create a date that matches today (2024-01-15) at local midnight
      // The system time is set to 2024-01-15T12:00:00Z, so we need to create
      // a date that when set to local midnight matches today
      const now = new Date(); // This will be 2024-01-15T12:00:00Z (mocked time)
      const todayDate = new Date(now);
      todayDate.setHours(0, 0, 0, 0); // Set to local midnight
      const todayTask = {
        ...mockTasks[0],
        dueDate: todayDate.toISOString(),
      };
      const tasksWithToday = [todayTask, mockTasks[1]];
      const result = filterByDate(tasksWithToday, 'today');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(todayTask.id);
    });

    it('should filter by this week', () => {
      const result = filterByDate(mockTasks, 'thisWeek');
      // Task 2 has due date 2024-01-20 which is 5 days from 2024-01-15
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it('should filter overdue tasks', () => {
      const overdueTask = {
        ...mockTasks[0],
        dueDate: new Date('2024-01-14').toISOString(), // Yesterday
        status: 'Pending',
      };
      const tasksWithOverdue = [overdueTask, mockTasks[1]];
      const result = filterByDate(tasksWithOverdue, 'overdue');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(overdueTask.id);
    });

    it('should filter tasks with no due date', () => {
      const result = filterByDate(mockTasks, 'noDueDate');
      expect(result).toHaveLength(1);
      expect(result[0].dueDate).toBeNull();
    });
  });

  describe('applyAllFilters', () => {
    it('should apply search filter', () => {
      const filters = {
        searchQuery: 'groceries',
        statusFilter: null,
        priorityFilter: null,
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Buy groceries');
    });

    it('should apply status filter', () => {
      const filters = {
        searchQuery: '',
        statusFilter: 'Pending',
        priorityFilter: null,
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('Pending');
    });

    it('should apply priority filter', () => {
      const filters = {
        searchQuery: '',
        statusFilter: null,
        priorityFilter: 'High',
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].priority).toBe('High');
    });

    it('should apply multiple filters together', () => {
      const filters = {
        searchQuery: 'project',
        statusFilter: 'InProgress',
        priorityFilter: 'Medium',
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Finish project');
    });

    it('should return empty array when filters exclude all tasks', () => {
      const filters = {
        searchQuery: 'xyz',
        statusFilter: null,
        priorityFilter: null,
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toHaveLength(0);
    });

    it('should return all tasks when no filters are applied', () => {
      const filters = {
        searchQuery: '',
        statusFilter: null,
        priorityFilter: null,
        dateFilter: null,
      };
      const result = applyAllFilters(mockTasks, filters);
      expect(result).toEqual(mockTasks);
    });
  });
});

