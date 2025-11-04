import React, { useState } from 'react';
import {
  formatDate,
  formatDateForInput,
  convertDateInputToISO,
  normalizeDateString,
  getPriorityColorPanel,
  getStatusColorPanel,
  getSizeColor,
  isTaskOverdue,
} from '../utils/taskUtils';
import { TASK_PRIORITIES, TASK_STATUSES, TASK_SIZES } from '../constants/taskConstants';

const TaskDetailsPanel = ({ task, onClose, onUpdate }) => {
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');

  if (!task) {
    return (
      <div className="w-full bg-white border-l border-gray-200 p-6 flex items-center justify-center">
        <p className="text-gray-500 text-center">Select a task to view details</p>
      </div>
    );
  }

  const handleFieldClick = (field) => {
    if (task.status === 'Completed') return;
    setEditingField(field);
    setEditValue(field === 'dueDate' ? formatDateForInput(task[field]) : (task[field] || ''));
  };

  const handleBlur = () => {
    if (editingField) {
      const updatedTask = { ...task };
      
      // Handle different field types
      if (editingField === 'priority') {
        if (editValue !== task.priority) {
          updatedTask.priority = editValue;
        }
      } else if (editingField === 'status') {
        if (editValue !== task.status) {
          updatedTask.status = editValue;
        }
      } else if (editingField === 'size') {
        if (editValue !== task.size) {
          updatedTask.size = editValue;
        }
      } else if (editingField === 'dueDate') {
        const newDate = convertDateInputToISO(editValue);
        const currentDateStr = normalizeDateString(task.dueDate);
        const newDateStr = editValue || null;
        
        if (newDateStr !== currentDateStr) {
          updatedTask.dueDate = newDate;
        }
      } else {
        const currentValue = task[editingField] || '';
        const newValue = String(editValue).trim();
        const currentValueTrimmed = String(currentValue).trim();
        if (newValue !== currentValueTrimmed) {
          updatedTask[editingField] = editValue;
        }
      }
      
      // Update if value changed
      const hasChanges = 
        (editingField === 'priority' && editValue !== task.priority) ||
        (editingField === 'status' && editValue !== task.status) ||
        (editingField === 'size' && editValue !== task.size) ||
        (editingField === 'dueDate' && (editValue || null) !== normalizeDateString(task.dueDate)) ||
        (['title', 'description'].includes(editingField) && String(editValue).trim() !== String(task[editingField] || '').trim());
      
      if (hasChanges) {
        onUpdate(task.id, updatedTask);
      }
    }
    setEditingField(null);
    setEditValue('');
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
  const isEditable = task.status !== 'Completed';

  return (
    <div className="bg-white border-l border-gray-200 flex flex-col h-full w-full">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Task Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6">
          {editingField === 'title' ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="text-xl font-semibold text-gray-800 mb-2 w-full border border-blue-500 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          ) : (
            <h3
              onClick={() => handleFieldClick('title')}
              className={`text-xl font-semibold text-gray-800 mb-2 ${isEditable ? 'cursor-pointer hover:bg-blue-50 px-3 py-2 rounded transition-colors' : ''}`}
            >
              {task.title}
            </h3>
          )}
          
          {editingField === 'description' ? (
            <textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              rows="3"
              className="text-gray-600 text-sm leading-relaxed w-full border border-blue-500 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          ) : (
            <div
              onClick={() => handleFieldClick('description')}
              className={`text-gray-600 text-sm leading-relaxed mb-3 ${isEditable ? 'cursor-pointer hover:bg-blue-50 px-3 py-2 rounded transition-colors' : ''}`}
            >
              {task.description || <span className="text-gray-400 italic">No description</span>}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Priority
            </label>
            <div className="mt-1">
              {editingField === 'priority' ? (
                <select
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={handleBlur}
                  onKeyDown={handleKeyDown}
                  className="text-sm font-semibold border border-blue-500 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  autoFocus
                >
                  {TASK_PRIORITIES.map(priority => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </select>
              ) : (
                <span
                  onClick={() => handleFieldClick('priority')}
                  className={`inline-block px-3 py-1 text-sm font-semibold rounded border ${getPriorityColorPanel(task.priority)} ${isEditable ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                >
                  {task.priority}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Status
            </label>
            <div className="mt-1">
              {editingField === 'status' ? (
                <select
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={handleBlur}
                  onKeyDown={handleKeyDown}
                  className="text-sm font-semibold border border-blue-500 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  autoFocus
                >
                  {TASK_STATUSES.map(status => (
                    <option key={status} value={status}>
                      {status === 'InProgress' ? 'In Progress' : status}
                    </option>
                  ))}
                </select>
              ) : (
                <span
                  onClick={() => handleFieldClick('status')}
                  className={`inline-block px-3 py-1 text-sm font-semibold rounded ${getStatusColorPanel(task.status)} ${isEditable ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                >
                  {task.status}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Size
            </label>
            <div className="mt-1">
              {editingField === 'size' ? (
                <select
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={handleBlur}
                  onKeyDown={handleKeyDown}
                  className="text-sm font-semibold border border-blue-500 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  autoFocus
                >
                  {TASK_SIZES.map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              ) : (
                <span
                  onClick={() => handleFieldClick('size')}
                  className={`inline-block px-3 py-1 text-sm font-semibold rounded ${getSizeColor(task.size)} ${isEditable ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                >
                  {task.size}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Created Date
            </label>
            <div className="mt-1 text-sm text-gray-700">
              {formatDate(task.createdDate, 'long') || '—'}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Due Date
            </label>
            <div className="mt-1">
              {editingField === 'dueDate' ? (
                <input
                  type="date"
                  value={editValue || ''}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={handleBlur}
                  onKeyDown={handleKeyDown}
                  className="text-sm border border-blue-500 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  autoFocus
                />
              ) : (
                <div
                  onClick={() => handleFieldClick('dueDate')}
                  className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'} ${isEditable ? 'cursor-pointer hover:bg-blue-50 px-3 py-1 rounded transition-colors' : ''}`}
                >
                  {task.dueDate ? formatDate(task.dueDate, 'long') : <span className="text-gray-400 italic">No due date</span>}
                  {isOverdue && (
                    <span className="ml-2 text-xs font-semibold">(Overdue)</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsPanel;
