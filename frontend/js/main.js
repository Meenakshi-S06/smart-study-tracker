// ==================== AUTHENTICATION UTILITIES ====================

// Get token from sessionStorage
function getToken() {
  return sessionStorage.getItem('edugrid_token');
}

// Set token
function setToken(token) {
  sessionStorage.setItem('edugrid_token', token);
}

// Remove token
function removeToken() {
  sessionStorage.removeItem('edugrid_token');
  sessionStorage.removeItem('edugrid_user');
}

// Get current user
function getCurrentUser() {
  const userStr = sessionStorage.getItem('edugrid_user');
  return userStr ? JSON.parse(userStr) : null;
}

// Set current user
function setCurrentUser(user) {
  sessionStorage.setItem('edugrid_user', JSON.stringify(user));
}

// Check if authenticated
function isAuthenticated() {
  return !!getToken();
}

// Logout
function logout() {
  removeToken();
  window.location.href = 'index.html';
}

// Check authentication and redirect
function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

// ==================== API CALL UTILITIES ====================

// Generic API call function
async function apiCall(endpoint, method = 'GET', data = null, useAuth = true) {
  try {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (useAuth) {
      const token = getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    
    const options = {
      method,
      headers
    };
    
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }
    
    const response = await fetch(endpoint, options);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || 'API call failed');
    }
    
    return result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ==================== DATE & TIME UTILITIES ====================

// Format date to readable string
function formatDate(dateString) {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

// Format date and time
function formatDateTime(dateString) {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Get relative time (e.g., "2 hours ago")
function getRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return formatDate(dateString);
}

// Check if date is today
function isToday(dateString) {
  if (!dateString) return false;
  const date = new Date(dateString);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

// Get days ago
function getDaysAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now - date;
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

// Format time in minutes to hours/minutes
function formatTimeSpent(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

// ==================== VALIDATION UTILITIES ====================

// Validate email
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Validate password
function validatePassword(password) {
  return password.length >= 6;
}

// Validate required field
function validateRequired(value) {
  return value && value.trim().length > 0;
}

// Show field error
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  
  field.classList.add('error');
  
  let errorDiv = field.parentElement.querySelector('.error-message');
  if (!errorDiv) {
    errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    field.parentElement.appendChild(errorDiv);
  }
  errorDiv.textContent = message;
}

// Clear field error
function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  
  field.classList.remove('error');
  const errorDiv = field.parentElement.querySelector('.error-message');
  if (errorDiv) errorDiv.remove();
}

// Clear all errors in form
function clearFormErrors(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  
  form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  form.querySelectorAll('.error-message').forEach(el => el.remove());
}

// ==================== UI UTILITIES ====================

// Show toast notification
function showToast(message, type = 'success') {
  // Remove existing toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
    <span>${message}</span>
  `;
  
  document.body.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Show loader
function showLoader(elementId = 'main-content') {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const loader = document.createElement('div');
  loader.className = 'loader-overlay';
  loader.innerHTML = '<div class="spinner"></div>';
  element.style.position = 'relative';
  element.appendChild(loader);
}

// Hide loader
function hideLoader(elementId = 'main-content') {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const loader = element.querySelector('.loader-overlay');
  if (loader) loader.remove();
}

// Open modal
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Confirm dialog
function confirmDialog(message) {
  return confirm(message);
}

// ==================== DATA FORMATTING UTILITIES ====================

// Truncate text
function truncateText(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Capitalize first letter
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Get priority color
function getPriorityColor(priority) {
  const colors = {
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#10B981'
  };
  return colors[priority] || colors.medium;
}

// Get status badge HTML
function getStatusBadge(status) {
  const badges = {
    'pending': '<span class="badge badge-warning">Pending</span>',
    'in-progress': '<span class="badge badge-info">In Progress</span>',
    'completed': '<span class="badge badge-success">Completed</span>',
    'paused': '<span class="badge badge-secondary">Paused</span>',
    'not-started': '<span class="badge badge-light">Not Started</span>'
  };
  return badges[status] || badges.pending;
}

// Get category icon
function getCategoryIcon(category) {
  const icons = {
    'record': 'fa-file-alt',
    'assignment': 'fa-tasks',
    'project': 'fa-project-diagram',
    'study': 'fa-book',
    'other': 'fa-sticky-note'
  };
  return icons[category] || icons.other;
}

// Get platform icon
function getPlatformIcon(platform) {
  const icons = {
    'skillrack': 'fa-code',
    'leetcode': 'fa-laptop-code',
    'hackerrank': 'fa-code-branch',
    'codechef': 'fa-utensils',
    'codeforces': 'fa-robot',
    'other': 'fa-terminal'
  };
  return icons[platform.toLowerCase()] || icons.other;
}

// ==================== NAVIGATION UTILITIES ====================

// Navigate to page
function navigateTo(page) {
  window.location.href = page;
}

// Go back
function goBack() {
  window.history.back();
}

// Update page title
function updatePageTitle(user) {
  const greetingEl = document.querySelector('.user-greeting');
  if (greetingEl && user) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    greetingEl.textContent = `${greeting}, ${user.name}! 👋`;
  }
}

// Set active nav item
function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('href') === page) {
      item.classList.add('active');
    }
  });
}

// ==================== HELPER FUNCTIONS ====================

// Format number with commas
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Calculate percentage
function calculatePercentage(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

// Get random color
function getRandomColor() {
  const colors = ['#B4A4E5', '#E5B4D8', '#A4D4E5', '#B4E5C4', '#F5D49E'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Sort array of objects by key
function sortBy(array, key, order = 'asc') {
  return array.sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1;
    } else {
      return a[key] < b[key] ? 1 : -1;
    }
  });
}

// Group array by key
function groupBy(array, key) {
  return array.reduce((result, item) => {
    (result[item[key]] = result[item[key]] || []).push(item);
    return result;
  }, {});
}

// Deep clone object
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Check if object is empty
function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}

// Sleep/delay function
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== INITIALIZATION ====================

// Initialize common elements (run on all pages except login)
function initCommonElements() {
  // Check authentication
  if (!requireAuth()) return;
  
  const user = getCurrentUser();
  if (!user) {
    logout();
    return;
  }
  
  // Update user info in UI
  updatePageTitle(user);
  
  const userNameEl = document.querySelector('.user-name');
  if (userNameEl) userNameEl.textContent = user.name;
  
  const userEmailEl = document.querySelector('.user-email');
  if (userEmailEl) userEmailEl.textContent = user.email;
  
  // Setup logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirmDialog('Are you sure you want to logout?')) {
        logout();
      }
    });
  }
  
  // Setup theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

// Console welcome message
console.log('%c EduGrid ', 'background: linear-gradient(135deg, #B4A4E5, #E5B4D8); color: white; font-size: 20px; padding: 10px;');
console.log('%c Turn Your Study Chaos Into Organized Success! ', 'color: #B4A4E5; font-size: 14px;');

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getToken,
    setToken,
    removeToken,
    getCurrentUser,
    setCurrentUser,
    isAuthenticated,
    logout,
    requireAuth,
    apiCall,
    formatDate,
    formatDateTime,
    formatTimeSpent,
    showToast,
    openModal,
    closeModal,
    validateEmail,
    validatePassword
  };
}