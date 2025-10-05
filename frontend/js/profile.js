// EduGrid/frontend/js/profile.js

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('profile.html')) {
        loadUserProfile();
        setupProfileFormHandler();
    }
});

/**
 * Fetches and displays the current user's profile and settings.
 */
async function loadUserProfile() {
    const user = getCurrentUser();
    if (!user) {
        logout();
        return;
    }

    showLoader('main-content');

    try {
        // 1. Fetch Profile Data from Backend
        const profileUrl = getApiUrl(API_CONFIG.ENDPOINTS.PROFILE, { id: user.id });
        const profileData = await apiCall(profileUrl, 'GET', null, true);

        // 2. Update UI with Profile Data
        document.getElementById('profile-user-name').textContent = profileData.name;
        document.getElementById('profile-user-email').textContent = profileData.email;
        document.getElementById('profile-created-at').textContent = formatDate(profileData.createdAt);

        // 3. Populate Settings Form
        document.getElementById('setting-name').value = profileData.name || '';
        document.getElementById('setting-daily-goal').value = profileData.dailyGoal || 5;
        document.getElementById('setting-theme').value = profileData.theme || 'light';
        
        // >>> POPULATE NEW TRACKING FIELDS <<<
        document.getElementById('setting-skillrackId').value = profileData.skillrackId || '';
        document.getElementById('setting-hackerrankId').value = profileData.hackerrankId || '';
        document.getElementById('setting-leetcodeId').value = profileData.leetcodeId || '';
        document.getElementById('setting-courseLink').value = profileData.courseLink || '';

        // 4. Update Quick Link in Info Card
        const courseLinkEl = document.getElementById('profile-course-link');
        if (profileData.courseLink && profileData.courseLink.startsWith('http')) {
             courseLinkEl.href = profileData.courseLink;
             courseLinkEl.classList.remove('hidden');
        } else {
             courseLinkEl.classList.add('hidden');
        }

        // Update current user session data just in case
        setCurrentUser(profileData);

    } catch (error) {
        console.error('Failed to load profile:', error);
        showToast('Could not load profile settings. Please try again.', 'danger');
    } finally {
        hideLoader('main-content');
    }
}

/**
 * Sets up the event handler for the profile settings form submission.
 */
function setupProfileFormHandler() {
    const form = document.getElementById('profile-settings-form');
    if (form) {
        form.addEventListener('submit', handleProfileUpdate);
    }
}

/**
 * Handles the submission of the profile settings form.
 */
async function handleProfileUpdate(e) {
    e.preventDefault();

    const user = getCurrentUser();
    if (!user) return;

    const name = document.getElementById('setting-name').value;
    const dailyGoal = parseInt(document.getElementById('setting-daily-goal').value, 10);
    const theme = document.getElementById('setting-theme').value;
    
    // >>> READ NEW TRACKING FIELDS <<<
    const skillrackId = document.getElementById('setting-skillrackId').value;
    const hackerrankId = document.getElementById('setting-hackerrankId').value;
    const leetcodeId = document.getElementById('setting-leetcodeId').value;
    const courseLink = document.getElementById('setting-courseLink').value;

    const updateData = {
        name,
        dailyGoal,
        theme,
        // >>> INCLUDE NEW FIELDS IN PAYLOAD <<<
        skillrackId,
        hackerrankId,
        leetcodeId,
        courseLink
    };

    // Simple client-side validation
    if (!name || dailyGoal <= 0) {
        showToast('Name is required and Daily Goal must be positive.', 'warning');
        return;
    }

    showLoader('profile-settings-form');

    try {
        const url = getApiUrl(API_CONFIG.ENDPOINTS.SETTINGS, { id: user.id });
        const result = await apiCall(url, 'PUT', updateData, true);

        // Update session storage
        setCurrentUser(result.user);
        
        // This instantly applies the new theme preference:
        applyTheme(result.user.theme); 

        // Reload data to confirm changes and update greetings/sidebar
        loadUserProfile(); 
        initCommonElements(); 
        
        showToast('Profile updated successfully!', 'success');

    } catch (error) {
        console.error('Profile update failed:', error);
        showToast(error.message || 'Failed to update profile. Server error.', 'danger');
    } finally {
        hideLoader('profile-settings-form');
    }
}