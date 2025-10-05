// EduGrid/frontend/js/courses.js

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('courses.html')) {
        loadCoursesData();
        setupAddCourseHandler();
    }
});

/**
 * Loads and renders active and completed courses for the user.
 */
async function loadCoursesData() {
    const user = getCurrentUser();
    if (!user) return;

    const activeListEl = document.getElementById('courses-list');
    
    // Clear lists and show loader
    activeListEl.innerHTML = '';
    document.getElementById('completed-courses-list').innerHTML = '';
    showLoader('main-content');

    try {
        // NOTE: This endpoint assumes your backend has /api/courses/:userId/active
        const coursesUrl = getApiUrl(API_CONFIG.ENDPOINTS.COURSES_ACTIVE, { userId: user.id });
        
        // Mock API call to simulate data (since backend routes weren't provided)
        const courses = await mockFetchCourses(user.id);
        
        const activeCourses = courses.filter(c => c.status === 'in-progress');
        const completedCourses = courses.filter(c => c.status === 'completed');

        // Render Active Courses
        if (activeCourses.length === 0) {
            activeListEl.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="fas fa-book-reader"></i>
                    <p>You are not currently enrolled in any active courses.</p>
                </div>
            `;
        } else {
            activeCourses.forEach(course => {
                activeListEl.appendChild(createCourseCard(course));
            });
        }

        // Render Completed Courses
        renderCompletedCourses(completedCourses);

    } catch (error) {
        console.error('Failed to load courses:', error);
        showToast('Could not load course data.', 'danger');
    } finally {
        hideLoader('main-content');
    }
}

/**
 * Creates the HTML card element for a single course.
 */
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <div class="flex-between">
            <h5 class="card-title text-primary">${truncateText(course.title, 35)}</h5>
            <span class="badge badge-info">${course.platform}</span>
        </div>
        <p class="text-secondary text-sm mt-1">${truncateText(course.description, 80)}</p>
        
        <div class="mt-2 text-sm">
            <p>Progress: <strong>${course.progress}%</strong></p>
            <div class="progress-bar mt-1">
                <div style="width: ${course.progress}%; background-color: ${course.progress === 100 ? '#10B981' : '#B4A4E5'};"></div>
            </div>
        </div>
        
        <div class="flex-between mt-2 pt-2 border-t border-light">
            <small class="text-muted"><i class="fas fa-clock"></i> Started: ${formatDate(course.startDate)}</small>
            <button class="btn btn-sm btn-secondary mark-complete-btn" data-id="${course.id}" title="Mark Complete">
                <i class="fas fa-check"></i>
            </button>
        </div>
    `;
    
    // Simple inline styling for a mock progress bar (usually done in CSS)
    const progressBarCSS = `
        height: 8px;
        background-color: var(--bg-hover);
        border-radius: 4px;
        overflow: hidden;
    `;
    card.querySelector('.progress-bar').style.cssText = progressBarCSS;
    
    return card;
}

/**
 * Renders the list of completed courses.
 */
function renderCompletedCourses(completedCourses) {
    const listEl = document.getElementById('completed-courses-list');
    listEl.innerHTML = '';

    if (completedCourses.length === 0) {
        listEl.innerHTML = `<p class="text-muted">No courses marked as completed yet.</p>`;
        return;
    }

    const ul = document.createElement('ul');
    completedCourses.forEach(course => {
        const li = document.createElement('li');
        li.className = 'flex-between p-2 border-b border-light';
        li.innerHTML = `
            <div>
                <strong>${course.title}</strong>
                <small class="text-muted ml-2">${course.platform}</small>
            </div>
            <span class="badge badge-success">Completed</span>
        `;
        ul.appendChild(li);
    });
    listEl.appendChild(ul);
}

/**
 * Placeholder for adding course functionality.
 */
function setupAddCourseHandler() {
    const addCourseBtn = document.getElementById('add-course-btn');
    if (addCourseBtn) {
        addCourseBtn.addEventListener('click', () => {
            showToast('Feature coming soon! (Add Course Modal goes here)', 'info');
            // TODO: Implement course modal/form
        });
    }
}


/**
 * MOCK FUNCTION: Simulates fetching course data from the backend.
 * Replace this with a real API call later:
 * return await apiCall(coursesUrl, 'GET', null, true);
 */
async function mockFetchCourses(userId) {
    // Wait a moment to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 500)); 

    return [
        {
            id: 'c1',
            userId: userId,
            title: 'React Basics & State Management',
            description: 'Learn the fundamentals of modern React development, hooks, and Redux.',
            platform: 'Udemy',
            startDate: '2025-09-01T00:00:00Z',
            progress: 75,
            status: 'in-progress'
        },
        {
            id: 'c2',
            userId: userId,
            title: 'Advanced JavaScript Data Structures',
            description: 'Deep dive into complex data types and algorithms.',
            platform: 'Coursera',
            startDate: '2025-10-15T00:00:00Z',
            progress: 40,
            status: 'in-progress'
        },
        {
            id: 'c3',
            userId: userId,
            title: 'Node.js & Express API Development',
            description: 'Building RESTful APIs with Node, Express, and MongoDB.',
            platform: 'FreeCodeCamp',
            startDate: '2025-07-20T00:00:00Z',
            progress: 100,
            status: 'completed'
        },
    ];
}