// Dashboard specific logic

document.addEventListener('DOMContentLoaded', () => {
    // Ensure this only runs on the dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboardData();
    }
});

async function loadDashboardData() {
    const user = getCurrentUser();
    if (!user) return;
    
    showLoader();

    try {
        // 1. Fetch Today's Tasks
        const tasksUrl = getApiUrl(API_CONFIG.ENDPOINTS.TASKS_TODAY, { userId: user.id });
        const tasksResult = await apiCall(tasksUrl, 'GET', null, true);
        
        // Filter for pending/in-progress tasks to show on dashboard
        const pendingTasks = tasksResult.filter(t => t.status !== 'completed');
        
        document.getElementById('tasks-today-stat').textContent = `${pendingTasks.length} Tasks`;
        
        // Render upcoming tasks (e.g., first 5)
        renderUpcomingTasks(pendingTasks.slice(0, 5));

        // 2. Update User-specific Goal Stat
        document.getElementById('daily-goal-stat').textContent = `${user.dailyGoal} points/day`;
        
        // 3. Fetch Coding Streak (Mocked for now as backend/routes/coding.js isn't provided)
        // const streakUrl = getApiUrl(API_CONFIG.ENDPOINTS.CODING_STREAK, { userId: user.id });
        // const streakResult = await apiCall(streakUrl, 'GET', null, true);
        // document.getElementById('coding-streak-stat').textContent = `${streakResult.streak || 0} Days`;
        document.getElementById('coding-streak-stat').textContent = `5 Days (Mock)`;


        // 4. Fetch Active Courses (Mocked)
        // const coursesUrl = getApiUrl(API_CONFIG.ENDPOINTS.COURSES_ACTIVE, { userId: user.id });
        // const coursesResult = await apiCall(coursesUrl, 'GET', null, true);
        // document.getElementById('active-courses-stat').textContent = `${coursesResult.length || 0} Courses`;
        document.getElementById('active-courses-stat').textContent = `2 Courses (Mock)`;

        
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        showToast('Could not load dashboard data. API error.', 'danger');
    } finally {
        hideLoader();
    }
}

function renderUpcomingTasks(tasks) {
    const listEl = document.getElementById('upcoming-tasks-list');
    listEl.innerHTML = ''; // Clear existing content

    if (tasks.length === 0) {
        listEl.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-check"></i>
                <p>No upcoming tasks today. Stay productive!</p>
            </div>
        `;
        return;
    }

    const ul = document.createElement('ul');
    ul.className = 'list-unstyled'; 

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'card-item flex-between p-2 mb-1 border-b border-light';
        li.innerHTML = `
            <div class="flex gap-2 items-center">
                <i class="fas ${getCategoryIcon(task.category)}" style="color: ${getPriorityColor(task.priority)}; font-size: 1.2rem;"></i>
                <div>
                    <strong>${truncateText(task.title, 50)}</strong>
                    <div class="text-muted text-sm">${formatDate(task.dueDate)} | ${capitalize(task.priority)}</div>
                </div>
            </div>
            ${getStatusBadge(task.status)}
        `;
        ul.appendChild(li);
    });

    listEl.appendChild(ul);
}