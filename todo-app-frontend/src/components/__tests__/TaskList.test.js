import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskList from '../TaskList';
import { TaskProvider } from '../../context/TaskContext';
import { taskApi } from '../../services/api';

// Mock the API
jest.mock('../../services/api');

const mockTasks = [
  {
    id: 1,
    title: 'Task 1',
    description: 'Description 1',
    createdDate: '2024-01-10T10:00:00Z',
    dueDate: '2024-01-15T10:00:00Z',
    priority: 'High',
    status: 'Pending',
    size: 'M',
  },
  {
    id: 2,
    title: 'Task 2',
    description: 'Description 2',
    createdDate: '2024-01-11T10:00:00Z',
    dueDate: null,
    priority: 'Low',
    status: 'Completed',
    size: 'S',
  },
];

const TestWrapper = ({ children }) => (
  <TaskProvider>
    {children}
  </TaskProvider>
);

describe('TaskList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    taskApi.getAllTasks.mockResolvedValue(mockTasks);
    taskApi.createTask.mockResolvedValue({
      id: 3,
      title: 'New Task',
      description: 'New Description',
      createdDate: new Date().toISOString(),
      priority: 'Low',
      status: 'Pending',
      size: 'M',
    });
    taskApi.updateTask.mockResolvedValue(null);
    taskApi.deleteTask.mockResolvedValue(true);
  });

  it('should render task list with header', async () => {
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('My Tasks')).toBeInTheDocument();
      expect(screen.getByText('Add New Task')).toBeInTheDocument();
    });
  });

  it('should display tasks in table', async () => {
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
    });
  });

  it('should show search input', async () => {
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/search tasks/i);
      expect(searchInput).toBeInTheDocument();
    });
  });

  it('should filter tasks by search query', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    await user.type(searchInput, 'Task 1');

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
    });
  });

  it('should filter tasks by status', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });

    const statusFilter = screen.getByDisplayValue('All Statuses');
    await user.selectOptions(statusFilter, 'Pending');

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
    });
  });

  it('should filter tasks by priority', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });

    const priorityFilter = screen.getByDisplayValue('All Priorities');
    await user.selectOptions(priorityFilter, 'High');

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
    });
  });

  it('should show completed tasks section', async () => {
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Completed Tasks')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
    });
  });

  it('should show "Create Task" button when no tasks exist', async () => {
    taskApi.getAllTasks.mockResolvedValue([]);

    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
      expect(screen.getByText(/create task/i)).toBeInTheDocument();
    });
  });

  it('should show "No tasks match your filters" when filters exclude all tasks', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <TaskList />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    await user.type(searchInput, 'xyz123');

    await waitFor(() => {
      expect(screen.getByText(/no tasks match your filters/i)).toBeInTheDocument();
    });
  });
});

