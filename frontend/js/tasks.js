// Tasks Manager specific logic

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('tasks.html')) {
        loadUserTasks();
        setupTaskModalEvents();
    }
});

function setupTaskModalEvents() {
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskForm = document.getElementById('task-form');
    
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', () => {
            // Reset form for new task
            taskForm.reset();
            openModal('task-modal');
        });
    }

    if (taskForm) {
        taskForm.addEventListener('submit', handleTaskFormSubmit);
    }
}

async function handleTaskFormSubmit(e) {
    e.preventDefault();
    
    const user = getCurrentUser();
    if (!user) {
        showToast('Please log in to create a task.', 'danger');
        return;
    }

    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
    const category = document.getElementById('task-category').value;
    const priority = document.getElementById('task-priority').value;
    const dueDate = document.getElementById('task-due-date').value;

    if (!title) {
        showToast('Task title is required.', 'warning');
        return;
    }

    const taskData = {
        userId: user.id,
        title,
        description,
        category,
        priority,
        dueDate: dueDate || null // Send null if empty string
    };

    try {
        const url = getApiUrl(API_CONFIG.ENDPOINTS.TASKS);
        await apiCall(url, 'POST', taskData, true);
        
        showToast('Task created successfully!', 'success');
        closeModal('task-modal');
        loadUserTasks(); // Reload the task list
        
    } catch (error) {
        showToast(error.message || 'Failed to create task.', 'danger');
    }
}

async function loadUserTasks() {
    const user = getCurrentUser();
    if (!user) return;

    const listEl = document.getElementById('tasks-list');
    listEl.innerHTML = ''; // Clear old content
    showLoader('tasks-list');

    try {
        // Fetch all tasks for the user
        const url = getApiUrl(API_CONFIG.ENDPOINTS.TASKS, { userId: user.id });
        const tasks = await apiCall(url, 'GET', null, true);

        if (tasks.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No tasks found. Click 'New Task' to get started!</p>
                </div>
            `;
            return;
        }

        tasks.forEach(task => {
            const taskItem = createTaskElement(task);
            listEl.appendChild(taskItem);
        });

    } catch (error) {
        showToast('Failed to load tasks.', 'danger');
    } finally {
        hideLoader('tasks-list');
    }
}

function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'card flex-between p-3 task-item';
    li.style.borderLeft = `5px solid ${getPriorityColor(task.priority)}`;
    li.setAttribute('data-task-id', task.id);

    li.innerHTML = `
        <div class="flex-1">
            <h4 class="flex items-center gap-2">
                <i class="fas ${getCategoryIcon(task.category)}"></i>
                ${task.title}
            </h4>
            <p class="text-muted mt-1 text-sm">${truncateText(task.description, 100)}</p>
            <div class="flex gap-3 mt-2 text-sm">
                <span><i class="fas fa-calendar-alt"></i> ${formatDate(task.dueDate)}</span>
                ${getStatusBadge(task.status)}
            </div>
        </div>
        <div class="flex-center gap-2">
            <button class="btn btn-sm btn-secondary toggle-status-btn" data-status="${task.status}" title="Toggle Status">
                <i class="fas fa-sync-alt"></i>
            </button>
            <button class="btn btn-sm btn-danger delete-task-btn" title="Delete Task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;

    // Setup event listeners for the buttons
    li.querySelector('.toggle-status-btn').addEventListener('click', () => toggleTaskStatus(task.id, task.status));
    li.querySelector('.delete-task-btn').addEventListener('click', () => deleteTask(task.id, task.title));

    return li;
}

async function toggleTaskStatus(taskId, currentStatus) {
    let newStatus;
    if (currentStatus === 'pending' || currentStatus === 'in-progress') {
        newStatus = 'completed';
    } else {
        newStatus = 'pending';
    }

    try {
        const url = getApiUrl(API_CONFIG.ENDPOINTS.TASKS) + `/${taskId}/status`;
        await apiCall(url, 'PATCH', { status: newStatus }, true);
        
        showToast(`Task status updated to ${capitalize(newStatus)}.`, 'success');
        loadUserTasks(); // Reload to reflect changes
        
    } catch (error) {
        showToast('Failed to update task status.', 'danger');
    }
}

async function deleteTask(taskId, title) {
    if (!confirmDialog(`Are you sure you want to delete the task: "${title}"?`)) {
        return;
    }

    try {
        const url = getApiUrl(API_CONFIG.ENDPOINTS.TASKS) + `/${taskId}`;
        await apiCall(url, 'DELETE', null, true);
        
        showToast(`Task "${title}" deleted successfully.`, 'success');
        loadUserTasks(); // Reload to reflect changes
        
    } catch (error) {
        showToast('Failed to delete task.', 'danger');
    }
}