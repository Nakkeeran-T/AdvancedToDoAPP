import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const calendarApi = {
    getCalendarTasks: (token, startDate, endDate) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { startDate, endDate }
        });
    },

    getTodayTasks: (token) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/today`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    getUpcomingTasks: (token) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/upcoming`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    getCompletedTasks: (token) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/completed`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    getPendingTasks: (token) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/pending`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    getTasksByPriority: (token, priority) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/priority/${priority}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    searchTasks: (token, query) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/search`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { query }
        });
    },

    getTaskStats: (token) => {
        return axios.get(`${API_BASE_URL}/calendar/tasks/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    }
};

export default calendarApi;
