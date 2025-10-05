// EduGrid/frontend/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
    // --- Access Global Utilities (from main.js and config.js) ---
    const { 
        getApiUrl, 
        API_CONFIG, 
        apiCall, 
        setToken, 
        setCurrentUser, 
        navigateTo,     
        showToast, 
        showFieldError, 
        clearFieldError, 
        validateEmail, 
        validatePassword,
        isAuthenticated 
    } = window; 

    // Redirect authenticated users from the login page
    if (isAuthenticated()) {
        navigateTo('dashboard.html');
        return;
    }

    // --- DOM Elements (MATCHES THE CORRECTED index.html) ---
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const toggleLoginPassword = document.getElementById('toggleLoginPassword'); // Optional password toggle

    // --- Tab Switching Logic ---
    function switchTab(target) {
        // Clear errors when switching tabs
        clearFieldError('login-email');
        clearFieldError('login-password');
        clearFieldError('reg-name');
        clearFieldError('reg-email');
        clearFieldError('reg-password');
        clearFieldError('reg-confirm-password');

        if (target === 'login') {
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
        } else {
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            registerForm.classList.remove('hidden');
            loginForm.classList.add('hidden');
        }
    }

    if (loginTab && registerTab) {
        loginTab.addEventListener('click', () => switchTab('login'));
        registerTab.addEventListener('click', () => switchTab('register'));
    }

    // --- Password Toggle ---
    if (toggleLoginPassword) {
        toggleLoginPassword.addEventListener('click', () => {
            const passwordInput = document.getElementById('login-password');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            toggleLoginPassword.classList.toggle('fa-eye');
            toggleLoginPassword.classList.toggle('fa-eye-slash');
        });
    }

    // 1. Login Handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            clearFieldError('login-email');
            clearFieldError('login-password');

            if (!validateEmail(email)) {
                showFieldError('login-email', 'Invalid email format.');
                return;
            }

            try {
                const url = getApiUrl(API_CONFIG.ENDPOINTS.LOGIN);
                const response = await apiCall(url, 'POST', { email, password }, false);
                
                setToken(response.token);
                setCurrentUser(response.user);
                showToast('Login successful! Redirecting...', 'success');
                
                setTimeout(() => navigateTo('dashboard.html'), 500);

            } catch (error) {
                showToast(error.message || 'Login Failed. Check credentials.', 'danger');
                showFieldError('login-password', error.message || 'Invalid email or password.');
            }
        });
    }

    // 2. Register Handler
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;

            document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

            let isValid = true;
            if (password !== confirmPassword) {
                showFieldError('reg-confirm-password', 'Passwords do not match.');
                isValid = false;
            }
            if (!validateEmail(email)) {
                showFieldError('reg-email', 'Invalid email format.');
                isValid = false;
            }
            if (!isValid) return;

            try {
                const url = getApiUrl(API_CONFIG.ENDPOINTS.REGISTER);
                const response = await apiCall(url, 'POST', { name, email, password }, false);
                
                setToken(response.token);
                setCurrentUser(response.user);
                showToast('Registration successful! Welcome.', 'success');
                
                setTimeout(() => navigateTo('dashboard.html'), 500);

            } catch (error) {
                showToast(error.message || 'Registration failed.', 'danger');
                if (error.message && error.message.includes('email already exists')) {
                    showFieldError('reg-email', error.message);
                }
            }
        });
    }
});