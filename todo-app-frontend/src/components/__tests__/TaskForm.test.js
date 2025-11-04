import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../TaskForm';

describe('TaskForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form fields for creating a new task', () => {
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/priority/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/size/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
    expect(screen.getByText(/create task/i)).toBeInTheDocument();
  });

  it('should render form fields for editing an existing task', () => {
    const task = {
      id: 1,
      title: 'Existing Task',
      description: 'Existing Description',
      dueDate: '2024-01-15',
      priority: 'High',
      status: 'InProgress',
      size: 'L',
    };

    render(<TaskForm task={task} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Existing Description')).toBeInTheDocument();
    expect(screen.getByText(/update task/i)).toBeInTheDocument();
  });

  it('should call onSubmit when form is submitted with valid data', async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const titleInput = screen.getByLabelText(/title/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    const submitButton = screen.getByText(/create task/i);

    await user.type(titleInput, 'New Task');
    await user.type(descriptionInput, 'New Description');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'New Description',
        dueDate: null,
        priority: 'Low',
        status: 'Pending',
        size: 'M',
      });
    });
  });

  it('should show validation error when title is empty', async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const submitButton = screen.getByText(/create task/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should show validation error when title exceeds max length', async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const titleInput = screen.getByLabelText(/title/i);
    const longTitle = 'A'.repeat(201);
    await user.type(titleInput, longTitle);

    const submitButton = screen.getByText(/create task/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/title must not exceed 200 characters/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should show validation error when description exceeds max length', async () => {
    const user = userEvent.setup({ delay: null }); // Disable delay for faster typing
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const titleInput = screen.getByLabelText(/title/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    const longDescription = 'A'.repeat(1001);

    await user.type(titleInput, 'Valid Title');
    // Use fireEvent for faster input of long text
    fireEvent.change(descriptionInput, { target: { value: longDescription } });

    const submitButton = screen.getByText(/create task/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/description must not exceed 1000 characters/i)).toBeInTheDocument();
    }, { timeout: 10000 }); // Increase timeout

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const cancelButton = screen.getByText(/cancel/i);
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('should clear error when user starts typing', async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // Submit empty form to trigger error
    const submitButton = screen.getByText(/create task/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    });

    // Start typing in title field
    const titleInput = screen.getByLabelText(/title/i);
    await user.type(titleInput, 'T');

    // Error should be cleared
    await waitFor(() => {
      expect(screen.queryByText(/title is required/i)).not.toBeInTheDocument();
    });
  });

  it('should update form fields when task prop changes', () => {
    const { rerender } = render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const task = {
      id: 1,
      title: 'Updated Task',
      description: 'Updated Description',
      dueDate: '2024-01-15',
      priority: 'High',
      status: 'InProgress',
      size: 'L',
    };

    rerender(<TaskForm task={task} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByDisplayValue('Updated Task')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Updated Description')).toBeInTheDocument();
  });
});

