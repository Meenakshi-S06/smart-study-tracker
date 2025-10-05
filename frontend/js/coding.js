// frontend/js/coding.js

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('coding.html')) {
        // Load stats, but the key is loading the submission list
        loadCodingStats(); 
        setupCodingModalHandlers();
    }
});

/**
 * Loads and displays user's overall coding statistics and recent activity.
 */
async function loadCodingStats() {
    const user = getCurrentUser();
    if (!user) return;
    
    showLoader('main-content');
    
    try {
        // --- Fetch Recent Submissions (REAL API CALL) ---
        const submissionsUrl = getApiUrl(API_CONFIG.ENDPOINTS.CODING_ALL, { userId: user.id });
        const submissions = await apiCall(submissionsUrl, 'GET', null, true);
        
        renderRecentSubmissions(submissions);

        // --- Calculate and Display Stats based on REAL data ---
        const { totalTimeMinutes, totalSolved, todaySolved, streak } = calculateCodingStats(submissions);

        document.getElementById('coding-streak').textContent = `${streak} Days`;
        document.getElementById('total-solved').textContent = totalSolved.toString();
        document.getElementById('today-solved').textContent = todaySolved.toString();
        document.getElementById('total-time').textContent = formatTimeSpent(totalTimeMinutes);

    } catch (error) {
        console.error('Failed to load coding data:', error);
        showToast('Could not load coding statistics. Try logging a new entry!', 'danger');
    } finally {
        hideLoader('main-content');
    }
}

/**
 * Calculates key statistics (streak, totals) from raw user submission data.
 */
function calculateCodingStats(submissions) {
    let totalTimeMinutes = 0;
    let totalSolved = submissions.length;
    let todaySolved = 0;
    let streak = 0;
    
    const today = new Date().toISOString().split('T')[0];
    const dates = new Set();
    
    submissions.forEach(sub => {
        totalTimeMinutes += sub.timeSpent;
        const subDate = new Date(sub.date).toISOString().split('T')[0];
        dates.add(subDate);

        if (subDate === today) {
            todaySolved++;
        }
    });

    // Simple streak calculation (can be improved)
    let currentDate = new Date();
    currentDate.setDate(currentDate.getDate()); // Start check from today or yesterday
    
    // Check if the submissions collection contains data for each consecutive day
    while(true) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // If today has entries, or if it's the current day and has no entries (streak is 0)
        // AND the current day is in the set of submission dates, continue streak
        if (dates.has(dateStr)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            // Check if yesterday had entries, if not, break the streak
            currentDate.setDate(currentDate.getDate() - 1);
            const yesterdayStr = currentDate.toISOString().split('T')[0];
            if (dates.has(yesterdayStr) || streak === 0) {
                 break;
            } else {
                 break;
            }
        }
    }
    
    // Simple fix: if today has no submissions, but yesterday did, the streak is based on yesterday's count
    if (todaySolved === 0 && dates.has(new Date(Date.now() - 86400000).toISOString().split('T')[0])) {
         // Keep the streak from yesterday
    } else if (todaySolved === 0 && streak > 0) {
        streak--; // If today has 0 solved, don't count today in the streak (unless you have data from yesterday)
    }

    return { totalTimeMinutes, totalSolved, todaySolved, streak };
}

/**
 * Sets up listeners for the modal open button and form submission.
 */
function setupCodingModalHandlers() {
    // ... (No change to this function)
    const addEntryBtn = document.getElementById('add-coding-entry-btn');
    const modalForm = document.getElementById('coding-log-form');
    
    if (addEntryBtn) {
        addEntryBtn.addEventListener('click', () => {
            modalForm.reset();
            document.getElementById('submission-date').value = new Date().toISOString().split('T')[0];
            openModal('coding-modal');
        });
    }

    if (modalForm) {
        modalForm.addEventListener('submit', handleLogSubmission);
    }
}

/**
 * Handles the submission of a new coding entry log. (REAL API CALL)
 */
async function handleLogSubmission(e) {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const title = document.getElementById('submission-title').value;
    const platform = document.getElementById('submission-platform').value;
    const timeSpent = parseInt(document.getElementById('submission-time').value, 10);
    const date = document.getElementById('submission-date').value;

    const entryData = {
        userId: user.id,
        title,
        platform,
        timeSpent, // in minutes (sent as number)
        date
    };
    
    if (timeSpent <= 0 || isNaN(timeSpent)) {
        showToast('Time Spent must be a positive number of minutes.', 'warning');
        return;
    }

    showLoader('coding-log-form');

    try {
        const url = getApiUrl(API_CONFIG.ENDPOINTS.CODING); 
        await apiCall(url, 'POST', entryData, true);

        showToast('Coding entry logged successfully!', 'success');
        closeModal('coding-modal');
        loadCodingStats(); 
        
    } catch (error) {
        showToast(error.message || 'Failed to log coding entry. Check server.', 'danger');
    } finally {
        hideLoader('coding-log-form');
    }
}

/**
 * Renders the recent submissions list. (No functional change)
 */
function renderRecentSubmissions(submissions) {
    const listEl = document.getElementById('recent-submissions-list');
    listEl.innerHTML = ''; 

    if (submissions.length === 0) {
         listEl.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-code"></i>
                <p>No coding submissions logged yet.</p>
            </div>
        `;
        return;
    }

    submissions.forEach(sub => {
        const li = document.createElement('li');
        li.className = 'card-item flex-between p-3 mb-2';
        li.innerHTML = `
            <div class="flex gap-3 items-center">
                <i class="fas ${getPlatformIcon(sub.platform)}" style="color: var(--primary); font-size: 1.2rem;"></i>
                <div>
                    <strong>${truncateText(sub.title, 50)}</strong>
                    <div class="text-muted text-sm">
                        ${sub.platform} | ${formatDate(sub.date)}
                    </div>
                </div>
            </div>
            <span class="badge badge-primary">${formatTimeSpent(sub.timeSpent)}</span>
        `;
        listEl.appendChild(li);
    });
}