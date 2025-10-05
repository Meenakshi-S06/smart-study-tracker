// Theme Management
const THEME_KEY = 'edugrid_theme';

// Get saved theme
function getSavedTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

// Save theme
function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

// Apply theme
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  
  // Update theme toggle button
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
  }
}

// Toggle theme
function toggleTheme() {
  const currentTheme = getSavedTheme();
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  
  applyTheme(newTheme);
  saveTheme(newTheme);
  
  // Update user settings in backend
  const user = getCurrentUser();
  if (user) {
    updateUserSettings(user.id, { theme: newTheme }).catch(console.error);
  }
  
  if (typeof showToast === 'function') {
    showToast(`Switched to ${newTheme} mode`, 'success');
  }
}

// Apply saved theme on page load
function applySavedTheme() {
  const theme = getSavedTheme();
  applyTheme(theme);
}

// Update user settings
async function updateUserSettings(userId, settings) {
  try {
    const response = await fetch(`http://localhost:5000/api/auth/settings/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('edugrid_token')}`
      },
      body: JSON.stringify(settings)
    });
    return await response.json();
  } catch (error) {
    console.error('Error updating settings:', error);
  }
}

// Get current user
function getCurrentUser() {
  const userStr = sessionStorage.getItem('edugrid_user');
  return userStr ? JSON.parse(userStr) : null;
}

// Initialize theme and attach event listeners
document.addEventListener('DOMContentLoaded', () => {
  applySavedTheme();
  
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
});