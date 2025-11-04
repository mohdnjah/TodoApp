import {
  formatDate,
  formatDateForInput,
  convertDateInputToISO,
  normalizeDateString,
  getPriorityColorTable,
  getPriorityColorPanel,
  getStatusColorTable,
  getStatusColorPanel,
  getSizeColor,
  isTaskOverdue,
  compareDateStrings,
} from '../taskUtils';

describe('taskUtils', () => {
  describe('formatDate', () => {
    it('should format date in short format by default', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const result = formatDate(date.toISOString());
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format date in long format when specified', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const result = formatDate(date.toISOString(), 'long');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should return null for null input', () => {
      const result = formatDate(null);
      expect(result).toBeNull();
    });

    it('should return null for empty string', () => {
      const result = formatDate('');
      expect(result).toBeNull();
    });
  });

  describe('formatDateForInput', () => {
    it('should format date for input field (YYYY-MM-DD)', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const result = formatDateForInput(date.toISOString());
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should return empty string for null input', () => {
      const result = formatDateForInput(null);
      expect(result).toBe('');
    });

    it('should return empty string for empty string', () => {
      const result = formatDateForInput('');
      expect(result).toBe('');
    });
  });

  describe('convertDateInputToISO', () => {
    it('should convert date input to ISO string', () => {
      const result = convertDateInputToISO('2024-01-15');
      expect(result).toBeTruthy();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should return null for empty string', () => {
      const result = convertDateInputToISO('');
      expect(result).toBeNull();
    });

    it('should return null for null input', () => {
      const result = convertDateInputToISO(null);
      expect(result).toBeNull();
    });
  });

  describe('normalizeDateString', () => {
    it('should normalize date string to YYYY-MM-DD format', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const result = normalizeDateString(date.toISOString());
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(result).toBe('2024-01-15');
    });

    it('should return null for null input', () => {
      const result = normalizeDateString(null);
      expect(result).toBeNull();
    });
  });

  describe('getPriorityColorTable', () => {
    it('should return correct color for High priority', () => {
      const result = getPriorityColorTable('High');
      expect(result).toBe('text-red-600');
    });

    it('should return correct color for Medium priority', () => {
      const result = getPriorityColorTable('Medium');
      expect(result).toBe('text-yellow-600');
    });

    it('should return correct color for Low priority', () => {
      const result = getPriorityColorTable('Low');
      expect(result).toBe('text-green-600');
    });

    it('should return default color for unknown priority', () => {
      const result = getPriorityColorTable('Unknown');
      expect(result).toBe('text-gray-600');
    });
  });

  describe('getPriorityColorPanel', () => {
    it('should return correct color classes for High priority', () => {
      const result = getPriorityColorPanel('High');
      expect(result).toContain('red');
    });

    it('should return correct color classes for Medium priority', () => {
      const result = getPriorityColorPanel('Medium');
      expect(result).toContain('yellow');
    });

    it('should return correct color classes for Low priority', () => {
      const result = getPriorityColorPanel('Low');
      expect(result).toContain('green');
    });
  });

  describe('getStatusColorTable', () => {
    it('should return correct color for Completed status', () => {
      const result = getStatusColorTable('Completed');
      expect(result).toBe('text-blue-600');
    });

    it('should return correct color for InProgress status', () => {
      const result = getStatusColorTable('InProgress');
      expect(result).toBe('text-purple-600');
    });

    it('should return correct color for Pending status', () => {
      const result = getStatusColorTable('Pending');
      expect(result).toBe('text-gray-600');
    });
  });

  describe('getStatusColorPanel', () => {
    it('should return correct color classes for Completed status', () => {
      const result = getStatusColorPanel('Completed');
      expect(result).toContain('blue');
    });

    it('should return correct color classes for InProgress status', () => {
      const result = getStatusColorPanel('InProgress');
      expect(result).toContain('purple');
    });
  });

  describe('getSizeColor', () => {
    it('should return correct color for L size', () => {
      const result = getSizeColor('L');
      expect(result).toContain('indigo');
    });

    it('should return correct color for M size', () => {
      const result = getSizeColor('M');
      expect(result).toContain('teal');
    });

    it('should return correct color for S size', () => {
      const result = getSizeColor('S');
      expect(result).toContain('pink');
    });
  });

  describe('isTaskOverdue', () => {
    it('should return true for overdue task', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = isTaskOverdue(yesterday.toISOString(), 'Pending');
      expect(result).toBe(true);
    });

    it('should return false for future due date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const result = isTaskOverdue(tomorrow.toISOString(), 'Pending');
      expect(result).toBe(false);
    });

    it('should return false for completed task even if overdue', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = isTaskOverdue(yesterday.toISOString(), 'Completed');
      expect(result).toBe(false);
    });

    it('should return false for task without due date', () => {
      const result = isTaskOverdue(null, 'Pending');
      expect(result).toBe(false);
    });
  });

  describe('compareDateStrings', () => {
    it('should return true for equal date strings', () => {
      const result = compareDateStrings('2024-01-15', '2024-01-15');
      expect(result).toBe(true);
    });

    it('should return false for different date strings', () => {
      const result = compareDateStrings('2024-01-15', '2024-01-16');
      expect(result).toBe(false);
    });

    it('should return true for null values', () => {
      const result = compareDateStrings(null, null);
      expect(result).toBe(true);
    });
  });
});

