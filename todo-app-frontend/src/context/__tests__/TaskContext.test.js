import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { TaskProvider, useTasks } from '../TaskContext';
import { taskApi } from '../../services/api';

// Mock the API
jest.mock('../../services/api');

const TestComponent = () => {
  const { tasks, loading, error } = useTasks();
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      {tasks.map(task => (
        <div key={task.id}>{task.title}</div>
      ))}
    </div>
  );
};

describe('TaskContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should provide tasks context', async () => {
    const mockTasks = [
      { id: 1, title: 'Task 1', description: 'Description 1', createdDate: new Date().toISOString(), priority: 'Low', status: 'Pending', size: 'M' },
      { id: 2, title: 'Task 2', description: 'Description 2', createdDate: new Date().toISOString(), priority: 'High', status: 'Completed', size: 'L' },
    ];

    taskApi.getAllTasks.mockResolvedValue(mockTasks);

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
    });
  });

  it('should handle errors', async () => {
    taskApi.getAllTasks.mockRejectedValue(new Error('Network error'));

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Error:/)).toBeInTheDocument();
    });
  });
});

