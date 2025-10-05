// EduGrid/frontend/js/analytics.js

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('analytics.html')) {
        loadAnalyticsDashboard();
    }
});

/**
 * Loads and displays all key performance indicators and charts.
 */
async function loadAnalyticsDashboard() {
    const user = getCurrentUser();
    if (!user) return;
    
    showLoader('main-content');
    
    try {
        const token = localStorage.getItem('token');
        const userId = user.id;
        
        // Fetch real data from backend
        const [overviewData, taskStats, codingStats, weeklyData] = await Promise.all([
            fetchOverview(userId, token),
            fetchTaskStats(userId, token),
            fetchCodingStats(userId, token),
            fetchWeeklyActivity(userId, token)
        ]);

        // Update KPI Cards - Top Row
        document.getElementById('productivity-score').textContent = `${overviewData.productivityScore}%`;
        document.getElementById('tasks-completed').textContent = overviewData.totalTasksCompleted;
        document.getElementById('problems-solved').textContent = overviewData.totalProblemsSolved;
        document.getElementById('courses-enrolled').textContent = overviewData.totalCourses;

        // Update Tasks Analytics Section
        document.getElementById('total-tasks').textContent = taskStats.totalTasks;
        document.getElementById('completed-tasks').textContent = taskStats.completedTasks;
        document.getElementById('inprogress-tasks').textContent = taskStats.inProgressTasks;
        document.getElementById('completion-rate').textContent = taskStats.totalTasks > 0 
            ? `${Math.round((taskStats.completedTasks / taskStats.totalTasks) * 100)}%` 
            : '0%';

        // Update Coding Analytics Section
        document.getElementById('total-problems').textContent = codingStats.totalProblems;
        document.getElementById('solved-problems').textContent = codingStats.solvedProblems;
        document.getElementById('easy-problems').textContent = codingStats.easyProblems;
        document.getElementById('medium-problems').textContent = codingStats.mediumProblems;
        document.getElementById('hard-problems').textContent = codingStats.hardProblems;

        // Render Weekly Activity
        renderWeeklyActivity(weeklyData.weeklyActivity);

    } catch (error) {
        console.error('Failed to load analytics dashboard:', error);
        showToast('Could not load analytics data.', 'danger');
    } finally {
        hideLoader('main-content');
    }
}

/**
 * Fetch overview data from backend
 */
async function fetchOverview(userId, token) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/analytics/${userId}/overview`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) throw new Error('Failed to fetch overview');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Overview fetch error:', error);
        return {
            productivityScore: 0,
            totalTasksCompleted: 0,
            totalProblemsSolved: 0,
            totalCourses: 0
        };
    }
}

/**
 * Fetch task statistics from backend
 */
async function fetchTaskStats(userId, token) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/analytics/${userId}/tasks-stats`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) throw new Error('Failed to fetch task stats');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Task stats fetch error:', error);
        return {
            totalTasks: 0,
            completedTasks: 0,
            inProgressTasks: 0,
            pendingTasks: 0
        };
    }
}

/**
 * Fetch coding statistics from backend
 */
async function fetchCodingStats(userId, token) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/analytics/${userId}/coding-stats`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) throw new Error('Failed to fetch coding stats');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Coding stats fetch error:', error);
        return {
            totalProblems: 0,
            solvedProblems: 0,
            easyProblems: 0,
            mediumProblems: 0,
            hardProblems: 0
        };
    }
}

/**
 * Fetch weekly activity from backend
 */
async function fetchWeeklyActivity(userId, token) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/analytics/${userId}/weekly-activity`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) throw new Error('Failed to fetch weekly activity');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Weekly activity fetch error:', error);
        return {
            weeklyActivity: [0, 0, 0, 0, 0, 0, 0]
        };
    }
}

/**
 * Renders the weekly activity - Fixed day alignment
 */
function renderWeeklyActivity(weeklyData) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    days.forEach((day, index) => {
        const dayElement = document.getElementById(`day-${day.toLowerCase()}`);
        if (dayElement) {
            dayElement.textContent = weeklyData[index] || 0;
        }
    });
}

/**
 * Helper function to capitalize first letter
 */
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Helper function to format time
 */
function formatTimeSpent(minutes) {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}