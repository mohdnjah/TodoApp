import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskDetailsPanel from '../TaskDetailsPanel';

describe('TaskDetailsPanel', () => {
  const mockOnClose = jest.fn();
  const mockOnUpdate = jest.fn();

  const mockTask = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    createdDate: '2024-01-10T10:00:00Z',
    dueDate: '2024-01-15T10:00:00Z',
    priority: 'High',
    status: 'Pending',
    size: 'M',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render task details', () => {
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
  });

  it('should show close button', () => {
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const closeButton = screen.getByRole('button', { name: '' });
    expect(closeButton).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const closeButton = screen.getByRole('button', { name: '' });
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should allow editing title field', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue({});
    
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const title = screen.getByText('Test Task');
    await user.click(title);

    const titleInput = screen.getByDisplayValue('Test Task');
    expect(titleInput).toBeInTheDocument();

    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Title');
    await user.tab();

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        title: 'Updated Title',
      }));
    });
  });

  it('should allow editing description field', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue({});
    
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const description = screen.getByText('Test Description');
    await user.click(description);

    const descriptionInput = screen.getByDisplayValue('Test Description');
    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'Updated Description');
    await user.tab();

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        description: 'Updated Description',
      }));
    });
  });

  it('should allow editing priority field', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue({});
    
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const priority = screen.getByText('High');
    await user.click(priority);

    const prioritySelect = screen.getByDisplayValue('High');
    await user.selectOptions(prioritySelect, 'Low');
    await user.tab();

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        priority: 'Low',
      }));
    });
  });

  it('should allow editing status field', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue({});
    
    render(<TaskDetailsPanel task={mockTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const status = screen.getByText('Pending');
    await user.click(status);

    const statusSelect = screen.getByDisplayValue('Pending');
    await user.selectOptions(statusSelect, 'InProgress');
    await user.tab();

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        status: 'InProgress',
      }));
    });
  });

  it('should not allow editing when task is completed', () => {
    const completedTask = {
      ...mockTask,
      status: 'Completed',
    };

    render(<TaskDetailsPanel task={completedTask} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    const title = screen.getByText('Test Task');
    fireEvent.click(title);

    // Should not show input field
    expect(screen.queryByDisplayValue('Test Task')).not.toBeInTheDocument();
  });

  it('should show "No description" when description is empty', () => {
    const taskWithoutDescription = {
      ...mockTask,
      description: null,
    };

    render(<TaskDetailsPanel task={taskWithoutDescription} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    expect(screen.getByText(/no description/i)).toBeInTheDocument();
  });

  it('should show "No due date" when due date is null', () => {
    const taskWithoutDueDate = {
      ...mockTask,
      dueDate: null,
    };

    render(<TaskDetailsPanel task={taskWithoutDueDate} onClose={mockOnClose} onUpdate={mockOnUpdate} />);

    expect(screen.getByText(/no due date/i)).toBeInTheDocument();
  });
});

