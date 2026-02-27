const API_BASE = window.location.origin;

// Check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        // If on protected pages, redirect to login
        if (window.location.pathname.includes('index.html') || 
            window.location.pathname.includes('dashboard.html')) {
            window.location.href = 'login.html';
        }
        return null;
    }
    return token;
}

// Verify token on page load
async function verifyAuth() {
    const token = localStorage.getItem('token');
    if (!token) return false;

    try {
        const response = await fetch(`${API_BASE}/api/auth/verify`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            return data.user;
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return false;
        }
    } catch (error) {
        console.error('Auth verification error:', error);
        return false;
    }
}

// Login handler
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email')?.value;
    const password = document.getElementById('password')?.value;
    const errorDiv = document.getElementById('errorMessage');

    try {
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'index.html';
        } else {
            errorDiv.textContent = data.error || 'Login failed';
            errorDiv.classList.add('show');
        }
    } catch (error) {
        errorDiv.textContent = 'Unable to connect to server';
        errorDiv.classList.add('show');
    }
}

// Register handler
async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName')?.value || document.getElementById('name')?.value;
    const email = document.getElementById('regEmail')?.value || document.getElementById('email')?.value;
    const password = document.getElementById('regPassword')?.value || document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('regConfirmPassword')?.value || document.getElementById('confirmPassword')?.value;
    const errorDiv = document.getElementById('registerErrorMessage') || document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');

    // Validate passwords match
    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match';
        errorDiv.classList.add('show');
        return;
    }

    // Validate password length
    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters';
        errorDiv.classList.add('show');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            successDiv.textContent = 'Account created successfully! Redirecting...';
            successDiv.classList.add('show');
            errorDiv.classList.remove('show');
            
            // Auto login after registration
            setTimeout(async () => {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'index.html';
            }, 1500);
        } else {
            errorDiv.textContent = data.error || 'Registration failed';
            errorDiv.classList.add('show');
            successDiv.classList.remove('show');
        }
    } catch (error) {
        errorDiv.textContent = 'Unable to connect to server';
        errorDiv.classList.add('show');
    }
}

// Logout handler
async function logout() {
    const token = localStorage.getItem('token');
    
    if (token) {
        try {
            await fetch(`${API_BASE}/api/auth/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Initialize auth forms
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Login/Register toggle (single page)
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const authTitle = document.getElementById('authTitle');
    const authSubtitle = document.getElementById('authSubtitle');

    function showLogin() {
        if (!loginForm || !registerForm) return;
        loginForm.style.display = '';
        registerForm.style.display = 'none';
        tabLogin?.classList.add('active');
        tabRegister?.classList.remove('active');
        if (authTitle) authTitle.textContent = 'Welcome Back';
        if (authSubtitle) authSubtitle.textContent = 'Sign in to your account';
        history.replaceState(null, '', 'login.html');
    }

    function showRegister() {
        if (!loginForm || !registerForm) return;
        loginForm.style.display = 'none';
        registerForm.style.display = '';
        tabRegister?.classList.add('active');
        tabLogin?.classList.remove('active');
        if (authTitle) authTitle.textContent = 'Create Account';
        if (authSubtitle) authSubtitle.textContent = 'Sign up to get started';
        history.replaceState(null, '', 'login.html#register');
    }

    tabLogin?.addEventListener('click', showLogin);
    tabRegister?.addEventListener('click', showRegister);

    if (window.location.hash === '#register') showRegister();
    else showLogin();

    // Check auth for protected pages
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname.includes('dashboard.html') ||
        window.location.pathname.includes('agents.html') ||
        window.location.pathname.includes('promptbooks.html') ||
        window.location.pathname.includes('custom-builds.html') ||
        window.location.pathname.includes('history.html') ||
        window.location.pathname.includes('settings.html')) {
        verifyAuth().then(isAuthenticated => {
            if (!isAuthenticated) {
                window.location.href = 'login.html';
            }
        });
    }
});

// Export for use in other files
window.checkAuth = checkAuth;
window.verifyAuth = verifyAuth;
window.logout = logout;
