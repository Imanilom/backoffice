import axios from 'axios';

const api = axios.create({
    // baseURL: '/api', // Disabled to prevent double prefix (/api/api/...) since code already has /api
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Optional: Global error logging or redirection for 401
        // if (error.response?.status === 401) { ... }
        return Promise.reject(error);
    }
);

export default api;
