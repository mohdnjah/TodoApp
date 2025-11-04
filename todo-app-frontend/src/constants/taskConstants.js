/**
 * Application constants
 */

export const API_BASE_URL = 'http://localhost:5000/api';

export const PANEL_DEFAULT_WIDTH = 384; // w-96 in pixels
export const PANEL_MIN_WIDTH = 300;
export const PANEL_MAX_WIDTH = 800;

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'InProgress', 'Completed'];
export const TASK_SIZES = ['S', 'M', 'L'];

export const TASK_DEFAULTS = {
  PRIORITY: 'Low',
  STATUS: 'Pending',
  SIZE: 'M'
};

export const VALIDATION_LIMITS = {
  TITLE_MAX_LENGTH: 200,
  DESCRIPTION_MAX_LENGTH: 1000
};

