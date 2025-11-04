import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { taskApi } from './services/api';

// Mock the API
jest.mock('./services/api');

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    taskApi.getAllTasks.mockResolvedValue([]);
  });

  it('should render the app with header', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/my tasks/i)).toBeInTheDocument();
    });
  });

  it('should render TaskList component', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/add new task/i)).toBeInTheDocument();
    });
  });
});
