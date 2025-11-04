import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskTableRow from '../TaskTableRow';

describe('TaskTableRow', () => {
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

  const mockOnClick = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnEdit = jest.fn();
  const mockOnToggleComplete = jest.fn();
  let mockOnUpdate;

  beforeEach(() => {
    mockOnUpdate = jest.fn().mockResolvedValue({});
    jest.clearAllMocks();
  });

  it('should render task data', () => {
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
  });

  it('should call onClick when row is clicked', () => {
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const row = screen.getByText('Test Task').closest('tr');
    fireEvent.click(row);

    expect(mockOnClick).toHaveBeenCalledWith(mockTask);
  });

  it('should call onToggleComplete when checkbox is clicked', async () => {
    const user = userEvent.setup();
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    expect(mockOnToggleComplete).toHaveBeenCalledWith(1, true);
  });

  it('should allow editing title field', async () => {
    const user = userEvent.setup();
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const title = screen.getByText('Test Task');
    await user.click(title);

    const titleInput = screen.getByDisplayValue('Test Task');
    expect(titleInput).toBeInTheDocument();

    // Clear and set new value using fireEvent for reliability
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    fireEvent.blur(titleInput);

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        title: 'Updated Title',
      }));
    });
  });

  it('should allow editing priority dropdown', async () => {
    const user = userEvent.setup();
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const priority = screen.getByText('High');
    await user.click(priority);

    const prioritySelect = screen.getByDisplayValue('High');
    await user.selectOptions(prioritySelect, 'Low');

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, expect.objectContaining({
        priority: 'Low',
      }));
    });
  });

  it('should not allow editing when task is completed', () => {
    const completedTask = {
      ...mockTask,
      status: 'Completed',
    };

    render(
      <table>
        <tbody>
          <TaskTableRow
            task={completedTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const title = screen.getByText('Test Task');
    fireEvent.click(title);

    // Should not show input field
    expect(screen.queryByDisplayValue('Test Task')).not.toBeInTheDocument();
  });

  it('should show strikethrough for completed tasks', () => {
    const completedTask = {
      ...mockTask,
      status: 'Completed',
    };

    render(
      <table>
        <tbody>
          <TaskTableRow
            task={completedTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const title = screen.getByText('Test Task');
    expect(title).toHaveClass('line-through');
  });

  it('should call onDelete when delete button is clicked', async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);

    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const deleteButton = screen.getByTitle(/delete task/i);
    await user.click(deleteButton);

    expect(window.confirm).toHaveBeenCalled();
    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it('should call onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={false}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const editButton = screen.getByTitle(/edit task/i);
    await user.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
  });

  it('should highlight row when selected', () => {
    render(
      <table>
        <tbody>
          <TaskTableRow
            task={mockTask}
            isSelected={true}
            onClick={mockOnClick}
            onDelete={mockOnDelete}
            onEdit={mockOnEdit}
            onToggleComplete={mockOnToggleComplete}
            onUpdate={mockOnUpdate}
          />
        </tbody>
      </table>
    );

    const row = screen.getByText('Test Task').closest('tr');
    expect(row).toHaveClass('bg-blue-50');
  });
});

