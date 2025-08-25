import axios from "axios";

const API_URL = "http://localhost:8080/api/tasks";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.warn("No token found in localStorage");
    return {};
  }
  return { Authorization: `Bearer ${token}` };
};

// Wrap requests with try/catch for better debugging
export const getAllTasks = async () => {
  try {
    return await axios.get(API_URL, { headers: getAuthHeaders() });
  } catch (err) {
    console.error("Error fetching tasks:", err);
    throw err;
  }
};

export const createTask = async (taskData) => {
  try {
    return await axios.post(API_URL, taskData, { headers: getAuthHeaders() });
  } catch (err) {
    console.error("Error creating task:", err);
    throw err;
  }
};

export const updateTask = async (id, updatedTask) => {
  try {
    return await axios.put(`${API_URL}/${id}`, updatedTask, { headers: getAuthHeaders() });
  } catch (err) {
    console.error("Error updating task:", err);
    throw err;
  }
};

export const deleteTask = async (id) => {
  try {
    return await axios.delete(`${API_URL}/${id}`, { headers: getAuthHeaders() });
  } catch (err) {
    console.error("Error deleting task:", err);
    throw err;
  }
};

export const createReminder = async (taskId, reminderData) => {
  try {
    return await axios.post(
      `http://localhost:8080/api/reminders/${taskId}`,
      reminderData,
      { headers: getAuthHeaders() }
    );
  } catch (err) {
    console.error("Error creating reminder:", err);
    throw err;
  }
};

export const setupRecurrence = async (taskId, recurrencePattern, endDate) => {
  try {
    const url = `http://localhost:8080/api/recurring-tasks/${taskId}/setup`;
    const params = {
      recurrencePattern,
    };

    if (endDate) {
      params.endDate = endDate;
    }

    return await axios.post(url, {}, { 
      headers: getAuthHeaders(),
      params 
    });
  } catch (err) {
    console.error("Error setting up recurrence:", err);
    throw err;
  }
};

