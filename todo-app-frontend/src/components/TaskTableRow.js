import React, { useState, useEffect } from 'react';
import {
  formatDate,
  formatDateForInput,
  convertDateInputToISO,
  normalizeDateString,
  getPriorityColorTable,
  getStatusColorTable,
  isTaskOverdue,
} from '../utils/taskUtils';
import { TASK_PRIORITIES, TASK_STATUSES, TASK_SIZES } from '../constants/taskConstants';

const TaskTableRow = ({ task, isSelected, onClick, onDelete, onEdit, onToggleComplete, onUpdate }) => {
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [optimisticValue, setOptimisticValue] = useState(null);

  // Clear optimistic value when task prop updates and matches
  useEffect(() => {
    if (optimisticValue?.field && task[optimisticValue.field] !== undefined) {
      const currentValue = task[optimisticValue.field];
      if (optimisticValue.field === 'dueDate') {
        const taskDateStr = normalizeDateString(currentValue);
        const optimisticDateStr = optimisticValue.value || null;
        if (taskDateStr === optimisticDateStr) {
          setOptimisticValue(null);
        }
      } else if (String(currentValue) === String(optimisticValue.value)) {
        setOptimisticValue(null);
      }
    }
  }, [task, optimisticValue]);

  // Update editValue when task prop changes (in case task data was updated from API)
  useEffect(() => {
    if (editingField && task[editingField] !== undefined) {
      if (editingField === 'dueDate') {
        setEditValue(formatDateForInput(task[editingField]));
      } else {
        setEditValue(task[editingField] || '');
      }
    }
  }, [task, editingField]);

  const handleCellClick = (e, field) => {
    e.stopPropagation();
    if (task.status === 'Completed') return;
    
    if (!isSelected) {
      onClick(task);
    }
    
    setEditingField(field);
    setEditValue(field === 'dueDate' ? formatDateForInput(task[field]) : (task[field] || ''));
  };

  const handleBlur = () => {
    if (editingField) {
      // Store field and value before clearing state
      const field = editingField;
      const value = editValue;
      
      const updatedTask = { ...task };
      
      // Handle different field types
      if (field === 'priority') {
        if (value !== task.priority) {
          updatedTask.priority = value;
        }
      } else if (field === 'status') {
        if (value !== task.status) {
          updatedTask.status = value;
        }
      } else if (field === 'size') {
        if (value !== task.size) {
          updatedTask.size = value;
        }
      } else if (field === 'dueDate') {
        const newDate = convertDateInputToISO(value);
        const newDateStr = value || null;
        const currentDateStr = normalizeDateString(task.dueDate);
        
        if (newDateStr !== currentDateStr) {
          updatedTask.dueDate = newDate;
        }
      } else {
        if (value !== task[field]) {
          updatedTask[field] = value;
        }
      }
      
      // Check if any value actually changed
      let hasChanges = false;
      let changedValue = null;
      
      const enumFields = ['priority', 'status', 'size'];
      if (enumFields.includes(field)) {
        if (value !== task[field]) {
          hasChanges = true;
          changedValue = value;
        }
      } else if (field === 'dueDate') {
        const newDateStr = value || null;
        const currentDateStr = normalizeDateString(task.dueDate);
        if (newDateStr !== currentDateStr) {
          hasChanges = true;
          changedValue = value; // Keep as YYYY-MM-DD for display
        }
      } else {
        // For text fields like title and description
        const currentValue = task[field] || '';
        const newValue = String(value).trim();
        const currentValueTrimmed = String(currentValue).trim();
        if (newValue !== currentValueTrimmed) {
          hasChanges = true;
          changedValue = value;
        }
      }
      
      // Clear editing state
      setEditingField(null);
      setEditValue('');
      
      // Update if value changed
      if (hasChanges && changedValue !== null) {
        // Set optimistic value
        setOptimisticValue({
          field: field,
          value: changedValue
        });
        
        // Call update
        onUpdate(task.id, updatedTask).catch(() => {
          // On error, clear optimistic update
          setOptimisticValue(null);
        });
      }
    }
  };

  // Get display value (use optimistic value if available, otherwise task prop)
  const getDisplayValue = (field) => {
    if (optimisticValue && optimisticValue.field === field) {
      return optimisticValue.value;
    }
    return task[field];
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setEditingField(null);
      setEditValue('');
    }
  };

  const isOverdue = isTaskOverdue(task.dueDate, task.status);
  
  // Handle dropdown change
  const handleDropdownChange = (field, newValue) => {
    const updatedTask = { ...task };
    updatedTask[field] = newValue;
    
    setOptimisticValue({ field, value: newValue });
    setEditingField(null);
    setEditValue('');
    
    onUpdate(task.id, updatedTask).catch(() => {
      setOptimisticValue(null);
    });
  };

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    const isCurrentlyCompleted = task.status === 'Completed';
    onToggleComplete(task.id, !isCurrentlyCompleted);
  };

  return (
    <tr
      onClick={() => onClick(task)}
      className={`border-b hover:bg-gray-50 cursor-pointer transition-colors ${
        isSelected ? 'bg-blue-50' : ''
      } ${task.status === 'Completed' ? 'opacity-60' : ''} ${
        isOverdue ? 'bg-red-50' : ''
      }`}
    >
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={task.status === 'Completed'}
          onChange={handleCheckboxClick}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
      </td>
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => handleCellClick(e, 'title')}>
        {editingField === 'title' ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm font-medium border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            autoFocus
          />
        ) : (
          <div className={`text-sm font-medium ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900 cursor-pointer hover:bg-blue-50 px-2 py-1 rounded'}`}>
            {getDisplayValue('title')}
          </div>
        )}
      </td>
      <td className="px-6 py-4" onClick={(e) => handleCellClick(e, 'description')}>
        {editingField === 'description' ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full max-w-xs"
            autoFocus
          />
        ) : (
          <div className={`text-sm text-gray-500 max-w-xs truncate cursor-pointer hover:bg-blue-50 px-2 py-1 rounded ${task.status === 'Completed' ? 'line-through' : ''}`}>
            {getDisplayValue('description') || '—'}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => handleCellClick(e, 'priority')}>
        {editingField === 'priority' ? (
          <select
            value={editValue}
            onChange={(e) => {
              e.stopPropagation();
              handleDropdownChange('priority', e.target.value);
            }}
            onClick={(e) => e.stopPropagation()}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm font-medium border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          >
            {TASK_PRIORITIES.map(priority => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        ) : (
          <span className={`text-sm font-medium ${task.status === 'Completed' ? 'line-through text-gray-500' : `${getPriorityColorTable(getDisplayValue('priority'))} cursor-pointer hover:bg-blue-50 px-2 py-1 rounded`}`}>
            {getDisplayValue('priority')}
          </span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => handleCellClick(e, 'status')}>
        {editingField === 'status' ? (
          <select
            value={editValue}
            onChange={(e) => {
              e.stopPropagation();
              handleDropdownChange('status', e.target.value);
            }}
            onClick={(e) => e.stopPropagation()}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm font-medium border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          >
            {TASK_STATUSES.map(status => (
              <option key={status} value={status}>
                {status === 'InProgress' ? 'In Progress' : status}
              </option>
            ))}
          </select>
        ) : (
          <span className={`text-sm font-medium ${task.status === 'Completed' ? 'line-through text-gray-500' : `${getStatusColorTable(getDisplayValue('status'))} cursor-pointer hover:bg-blue-50 px-2 py-1 rounded`}`}>
            {getDisplayValue('status')}
          </span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => handleCellClick(e, 'size')}>
        {editingField === 'size' ? (
          <select
            value={editValue}
            onChange={(e) => {
              e.stopPropagation();
              handleDropdownChange('size', e.target.value);
            }}
            onClick={(e) => e.stopPropagation()}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          >
            {TASK_SIZES.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        ) : (
          <span className={`text-sm ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-600 cursor-pointer hover:bg-blue-50 px-2 py-1 rounded'}`}>
            {getDisplayValue('size')}
          </span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`text-sm ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-500'}`}>
          {formatDate(task.createdDate) || '—'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => handleCellClick(e, 'dueDate')}>
        {editingField === 'dueDate' ? (
          <input
            type="date"
            value={editValue || ''}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="text-sm border border-blue-500 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        ) : (
          <span className={`text-sm inline-flex items-center gap-1 ${task.status === 'Completed' ? 'line-through text-gray-500' : `${isOverdue ? 'text-red-600 font-medium' : 'text-gray-500'} cursor-pointer hover:bg-blue-50 px-2 py-1 rounded`}`}>
            {isOverdue && (
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}
            {formatDate(getDisplayValue('dueDate')) || '—'}
          </span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <div className="flex justify-end gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="text-blue-600 hover:text-blue-800 transition-colors p-1 rounded hover:bg-blue-50"
            title="Edit task"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Are you sure you want to delete this task?')) {
                onDelete(task.id);
              }
            }}
            className="text-red-600 hover:text-red-800 transition-colors p-1 rounded hover:bg-red-50"
            title="Delete task"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
};

export default TaskTableRow;

