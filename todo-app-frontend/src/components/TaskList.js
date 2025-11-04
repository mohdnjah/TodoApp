import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTasks } from '../context/TaskContext';
import TaskTableRow from './TaskTableRow';
import TaskForm from './TaskForm';
import TaskDetailsPanel from './TaskDetailsPanel';
import { PANEL_DEFAULT_WIDTH, PANEL_MIN_WIDTH, PANEL_MAX_WIDTH, TASK_PRIORITIES, TASK_STATUSES } from '../constants/taskConstants';
import { applyAllFilters } from '../utils/searchUtils';

const TaskList = () => {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [panelWidth, setPanelWidth] = useState(PANEL_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' or 'desc'
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('all');

  // Sort function
  const sortTasks = (taskList, column, direction) => {
    if (!column) return taskList;

    return [...taskList].sort((a, b) => {
      let aValue = a[column];
      let bValue = b[column];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Handle dates
      if (column === 'createdDate' || column === 'dueDate') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle strings (case-insensitive)
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      // Compare values
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  // Handle column header click
  const handleSort = (column) => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New column, start with ascending
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Apply filters and separate tasks into active and completed, then sort them
  const { activeTasks, completedTasks } = useMemo(() => {
    // Apply filters to all tasks
    const filters = {
      searchQuery,
      statusFilter: statusFilter === 'All' ? null : statusFilter,
      priorityFilter: priorityFilter === 'All' ? null : priorityFilter,
      dateFilter: dateFilter === 'all' ? null : dateFilter,
    };
    
    const filteredTasks = applyAllFilters(tasks, filters);
    
    // Separate into active and completed
    const active = filteredTasks.filter(task => task.status !== 'Completed');
    const completed = filteredTasks.filter(task => task.status === 'Completed');
    
    // Sort both lists
    const sortedActive = sortTasks(active, sortColumn, sortDirection);
    const sortedCompleted = sortTasks(completed, sortColumn, sortDirection);
    
    return { activeTasks: sortedActive, completedTasks: sortedCompleted };
  }, [tasks, sortColumn, sortDirection, searchQuery, statusFilter, priorityFilter, dateFilter]);

  // Update selected task when tasks list updates (to keep it in sync)
  useEffect(() => {
    if (selectedTask) {
      const updatedTask = tasks.find(t => t.id === selectedTask.id);
      if (updatedTask) {
        // Always update to ensure selectedTask has the latest data from the API
        setSelectedTask(updatedTask);
      } else {
        // Task was deleted, clear selection
        setSelectedTask(null);
      }
    }
  }, [tasks]);

  // Sort icon component
  const SortIcon = ({ column }) => {
    if (sortColumn !== column) {
      return (
        <span className="ml-1 text-gray-400">
          <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </span>
      );
    }
    return (
      <span className="ml-1 text-gray-600">
        {sortDirection === 'asc' ? (
          <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        ) : (
          <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </span>
    );
  };

  const handleCreate = () => {
    setEditingTask(null);
    setSelectedTask(null);
    setShowForm(true);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setSelectedTask(null);
    setShowForm(true);
  };

  const handleTaskClick = (task) => {
    // Don't update selection if clicking on the same task to avoid losing focus
    if (selectedTask && selectedTask.id === task.id) {
      return;
    }
    setSelectedTask(task);
    setShowForm(false);
  };

  const handleCloseDetails = () => {
    setSelectedTask(null);
  };

  const handleSubmit = async (taskData) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, taskData);
      } else {
        await createTask(taskData);
      }
      setShowForm(false);
      setEditingTask(null);
      setSelectedTask(null);
    } catch (err) {
      console.error('Error saving task:', err);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      if (selectedTask && selectedTask.id === id) {
        setSelectedTask(null);
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const handleToggleComplete = async (id, isCompleted) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (task) {
        await updateTask(id, {
          ...task,
          status: isCompleted ? 'Completed' : 'Pending',
        });
      }
    } catch (err) {
      console.error('Error updating task status:', err);
    }
  };

  const handleUpdate = async (id, updatedTask) => {
    const updateDto = {
      title: updatedTask.title,
      description: updatedTask.description,
      dueDate: updatedTask.dueDate,
      priority: updatedTask.priority,
      status: updatedTask.status,
      size: updatedTask.size,
    };
    
    return await updateTask(id, updateDto);
  };

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isResizing) return;
    
            const newWidth = window.innerWidth - e.clientX;
            const constrainedWidth = Math.max(PANEL_MIN_WIDTH, Math.min(PANEL_MAX_WIDTH, newWidth));
    setPanelWidth(constrainedWidth);
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  // Set up global mouse event listeners for resizing
  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  if (loading && tasks.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-600 text-lg">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Add New Task
            </button>
          </div>
          
          {/* Search and Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mt-4">
            {/* Search Input */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search tasks by title or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            {/* Status Filter */}
            <div className="w-full md:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Statuses</option>
                {TASK_STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status === 'InProgress' ? 'In Progress' : status}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Priority Filter */}
            <div className="w-full md:w-48">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Priorities</option>
                {TASK_PRIORITIES.map(priority => (
                  <option key={priority} value={priority}>{priority}</option>
                ))}
              </select>
            </div>
            
            {/* Date Filter */}
            <div className="w-full md:w-48">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="thisWeek">This Week</option>
                <option value="overdue">Overdue</option>
                <option value="noDueDate">No Due Date</option>
              </select>
            </div>
            
            {/* Clear Filters Button */}
            {(searchQuery || statusFilter !== 'All' || priorityFilter !== 'All' || dateFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                  setPriorityFilter('All');
                  setDateFilter('all');
                }}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            Error: {error}
          </div>
        )}

        {showForm && (
          <div className="mx-6 mt-4">
            <TaskForm
              task={editingTask}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        )}

        <div className="flex-1 overflow-auto">
          {activeTasks.length === 0 && !loading && tasks.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-600 text-lg mb-4">No tasks yet. Create your first task!</p>
                <button
                  onClick={handleCreate}
                  className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Create Task
                </button>
              </div>
            </div>
          ) : activeTasks.length === 0 && !loading && tasks.length > 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-600 text-lg mb-2">No tasks match your filters.</p>
                <p className="text-gray-500 text-sm mb-4">Try adjusting your search or filter criteria.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                    setPriorityFilter('All');
                    setDateFilter('all');
                  }}
                  className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-6 my-4 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                        
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('title')}
                      >
                        Title
                        <SortIcon column="title" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('description')}
                      >
                        Description
                        <SortIcon column="description" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('priority')}
                      >
                        Priority
                        <SortIcon column="priority" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('status')}
                      >
                        Status
                        <SortIcon column="status" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('size')}
                      >
                        Size
                        <SortIcon column="size" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('createdDate')}
                      >
                        Created
                        <SortIcon column="createdDate" />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                        onClick={() => handleSort('dueDate')}
                      >
                        Due Date
                        <SortIcon column="dueDate" />
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {activeTasks.map((task) => (
                      <TaskTableRow
                        key={task.id}
                        task={task}
                        isSelected={selectedTask?.id === task.id}
                        onClick={handleTaskClick}
                        onDelete={handleDelete}
                        onEdit={handleEdit}
                        onToggleComplete={handleToggleComplete}
                        onUpdate={handleUpdate}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Completed Tasks Section */}
          {completedTasks.length > 0 && (
            <div className="mx-6 my-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Completed Tasks</h2>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                          
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('title')}
                        >
                          Title
                          <SortIcon column="title" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('description')}
                        >
                          Description
                          <SortIcon column="description" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('priority')}
                        >
                          Priority
                          <SortIcon column="priority" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('status')}
                        >
                          Status
                          <SortIcon column="status" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('size')}
                        >
                          Size
                          <SortIcon column="size" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('createdDate')}
                        >
                          Created
                          <SortIcon column="createdDate" />
                        </th>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                          onClick={() => handleSort('dueDate')}
                        >
                          Due Date
                          <SortIcon column="dueDate" />
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {completedTasks.map((task) => (
                        <TaskTableRow
                          key={task.id}
                          task={task}
                          isSelected={selectedTask?.id === task.id}
                          onClick={handleTaskClick}
                          onDelete={handleDelete}
                          onEdit={handleEdit}
                          onToggleComplete={handleToggleComplete}
                          onUpdate={handleUpdate}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {loading && tasks.length > 0 && (
            <div className="text-center py-4 text-gray-600">
              Loading...
            </div>
          )}
        </div>
      </div>

      {/* Resize handle */}
      {selectedTask && (
        <div
          onMouseDown={handleMouseDown}
          className={`w-1 bg-gray-300 hover:bg-blue-500 cursor-col-resize transition-colors ${
            isResizing ? 'bg-blue-500' : ''
          }`}
          style={{ cursor: 'col-resize' }}
        />
      )}

      {/* Details panel */}
              {selectedTask && (
                <div style={{ width: `${panelWidth}px`, minWidth: `${PANEL_MIN_WIDTH}px`, maxWidth: `${PANEL_MAX_WIDTH}px` }}>
          <TaskDetailsPanel
            task={selectedTask}
            onClose={handleCloseDetails}
            onUpdate={handleUpdate}
          />
        </div>
      )}
    </div>
  );
};

export default TaskList;
