/**
 * Utility functions for task-related operations
 */

/**
 * Formats a date string to a readable format
 * @param {string|null} dateString - ISO date string
 * @param {string} format - 'short' | 'long' (default: 'short')
 * @returns {string|null} Formatted date string or null
 */
export const formatDate = (dateString, format = 'short') => {
  if (!dateString) return null;
  
  try {
    const date = new Date(dateString);
    const options = format === 'long' 
      ? { year: 'numeric', month: 'long', day: 'numeric' }
      : { year: 'numeric', month: 'short', day: 'numeric' };
    
    return date.toLocaleDateString('en-US', options);
  } catch (error) {
    console.error('Error formatting date:', error);
    return null;
  }
};

/**
 * Formats a date for date input (YYYY-MM-DD)
 * @param {string|null} dateString - ISO date string
 * @returns {string} Date string in YYYY-MM-DD format or empty string
 */
export const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch (error) {
    console.error('Error formatting date for input:', error);
    return '';
  }
};

/**
 * Converts a date input value to ISO string
 * @param {string} dateValue - Date string in YYYY-MM-DD format
 * @returns {string|null} ISO date string or null
 */
export const convertDateInputToISO = (dateValue) => {
  if (!dateValue) return null;
  try {
    return new Date(dateValue).toISOString();
  } catch (error) {
    console.error('Error converting date input:', error);
    return null;
  }
};

/**
 * Gets Tailwind CSS classes for priority display in table
 * @param {string} priority - Priority value
 * @returns {string} Tailwind CSS classes
 */
export const getPriorityColorTable = (priority) => {
  switch (priority) {
    case 'High':
      return 'text-red-600';
    case 'Medium':
      return 'text-yellow-600';
    case 'Low':
      return 'text-green-600';
    default:
      return 'text-gray-600';
  }
};

/**
 * Gets Tailwind CSS classes for priority display in panel/card
 * @param {string} priority - Priority value
 * @returns {string} Tailwind CSS classes
 */
export const getPriorityColorPanel = (priority) => {
  switch (priority) {
    case 'High':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Low':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

/**
 * Gets Tailwind CSS classes for status display in table
 * @param {string} status - Status value
 * @returns {string} Tailwind CSS classes
 */
export const getStatusColorTable = (status) => {
  switch (status) {
    case 'Completed':
      return 'text-blue-600';
    case 'InProgress':
      return 'text-purple-600';
    case 'Pending':
      return 'text-gray-600';
    default:
      return 'text-gray-600';
  }
};

/**
 * Gets Tailwind CSS classes for status display in panel/card
 * @param {string} status - Status value
 * @returns {string} Tailwind CSS classes
 */
export const getStatusColorPanel = (status) => {
  switch (status) {
    case 'Completed':
      return 'bg-blue-100 text-blue-800';
    case 'InProgress':
      return 'bg-purple-100 text-purple-800';
    case 'Pending':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

/**
 * Gets Tailwind CSS classes for size display in panel/card
 * @param {string} size - Size value
 * @returns {string} Tailwind CSS classes
 */
export const getSizeColor = (size) => {
  switch (size) {
    case 'L':
      return 'bg-indigo-100 text-indigo-800';
    case 'M':
      return 'bg-teal-100 text-teal-800';
    case 'S':
      return 'bg-pink-100 text-pink-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

/**
 * Checks if a task is overdue
 * @param {string|null} dueDate - ISO date string
 * @param {string} status - Task status
 * @returns {boolean} True if task is overdue and not completed
 */
export const isTaskOverdue = (dueDate, status) => {
  if (!dueDate || status === 'Completed') return false;
  return new Date(dueDate) < new Date();
};

/**
 * Compares two date strings in YYYY-MM-DD format
 * @param {string|null} date1 - First date string
 * @param {string|null} date2 - Second date string
 * @returns {boolean} True if dates are equal
 */
export const compareDateStrings = (date1, date2) => {
  const d1 = date1 || null;
  const d2 = date2 || null;
  return d1 === d2;
};

/**
 * Normalizes a date string to YYYY-MM-DD format for comparison
 * @param {string|null} dateString - ISO date string
 * @returns {string|null} Date string in YYYY-MM-DD format or null
 */
export const normalizeDateString = (dateString) => {
  if (!dateString) return null;
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch (error) {
    console.error('Error normalizing date:', error);
    return null;
  }
};

