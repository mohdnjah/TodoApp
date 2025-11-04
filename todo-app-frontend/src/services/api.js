import { API_BASE_URL } from '../constants/taskConstants';

const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.title || errorData.message || errorMessage;
    } catch (e) {
      // Use status text if response is not JSON
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  // Handle 204 No Content response
  if (response.status === 204) {
    return null;
  }
  return await response.json();
};

const handleFetchError = (error) => {
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    throw new Error('Unable to connect to the API. Please make sure the backend API is running on http://localhost:5000');
  }
  throw error;
};

export const taskApi = {
  // Get all tasks
  getAllTasks: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Tasks`);
      return await handleResponse(response);
    } catch (error) {
      handleFetchError(error);
    }
  },

  // Get task
  getTaskById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Tasks/${id}`);
      return await handleResponse(response);
    } catch (error) {
      handleFetchError(error);
    }
  },

  // Create task
  createTask: async (task) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(task),
      });
      return await handleResponse(response);
    } catch (error) {
      handleFetchError(error);
    }
  },

  // Update task
  updateTask: async (id, task) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(task),
      });
      return await handleResponse(response);
    } catch (error) {
      handleFetchError(error);
    }
  },

  // Delete task
  deleteTask: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Tasks/${id}`, {
        method: 'DELETE',
      });
      await handleResponse(response);
      return true;
    } catch (error) {
      handleFetchError(error);
    }
  },
};

