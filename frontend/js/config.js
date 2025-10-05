// API Configuration
const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  ENDPOINTS: {
    // Auth
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile/:id',
    PROFILE_BASE: '/auth/profile',
    SETTINGS: '/auth/settings',
    
    // Tasks
    TASKS: '/tasks',
    TASKS_TODAY: '/tasks/:userId/today',
    
    // Coding
    CODING: '/coding',
    CODING_TODAY: '/coding/:userId/today',
    CODING_STREAK: '/coding/:userId/streak',
    CODING_STATS: '/coding/:userId/stats',
    
    // Courses
    COURSES: '/courses',
    COURSES_ACTIVE: '/courses/:userId/active',
    
    // Analytics
    ANALYTICS: '/analytics',  // <-- ADD THIS LINE!
    ANALYTICS_OVERVIEW: '/analytics/:userId/overview',
    ANALYTICS_TASKS: '/analytics/:userId/tasks-stats',
    ANALYTICS_CODING: '/analytics/:userId/coding-stats',
    ANALYTICS_WEEKLY: '/analytics/:userId/weekly-activity',
    ANALYTICS_PRODUCTIVITY: '/analytics/:userId/productivity-score'
  }
};

// Get full API URL
function getApiUrl(endpoint, params = {}) {
  let url = API_CONFIG.BASE_URL + endpoint;
  
  // Replace URL parameters
  Object.keys(params).forEach(key => {
    url = url.replace(`:${key}`, params[key]);
  });
  
  return url;
}