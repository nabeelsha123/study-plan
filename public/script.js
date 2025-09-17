class AuthManager {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('studyflow_users')) || [];
        this.currentUser = JSON.parse(sessionStorage.getItem('studyflow_current_user')) || null;
        this.init();
    }

    init() {
        this.bindEvents();
        if (this.currentUser) {
            this.showMainApp();
        }
    }

    bindEvents() {
        document.getElementById('loginFormEl').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        document.getElementById('registerFormEl').addEventListener('submit', (e) => {
            e.preventDefault();
            this.register();
        });

        document.getElementById('profileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile();
        });

        // Bind session form if it exists
        if (document.getElementById('sessionForm')) {
            document.getElementById('sessionForm').addEventListener('submit', (e) => {
                e.preventDefault();
                studyPlanner.addSession();
            });
        }
    }

    register() {
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields!', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match!', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters!', 'error');
            return;
        }

        if (this.users.find(user => user.email === email)) {
            this.showNotification('Email already exists!', 'error');
            return;
        }

        const user = {
            id: Date.now().toString(),
            name,
            email,
            password: this.hashPassword(password),
            createdAt: new Date().toISOString(),
            sessions: []
        };

        this.users.push(user);
        this.saveUsers();
        this.showNotification('Registration successful!', 'success');
        showLogin();
    }

    login() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            this.showNotification('Please fill in all fields!', 'error');
            return;
        }

        const user = this.users.find(u => u.email === email && u.password === this.hashPassword(password));

        if (!user) {
            this.showNotification('Invalid email or password!', 'error');
            return;
        }

        this.currentUser = user;
        sessionStorage.setItem('studyflow_current_user', JSON.stringify(user));
        this.showMainApp();
        this.showNotification('Login successful!', 'success');
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('studyflow_current_user');
        this.showAuthSection();
        this.showNotification('Logged out successfully!', 'success');
    }

    updateProfile() {
        const name = document.getElementById('updateName').value.trim();
        const email = document.getElementById('updateEmail').value.trim();

        if (!name || !email) {
            this.showNotification('Please fill in all fields!', 'error');
            return;
        }

        if (this.users.find(user => user.email === email && user.id !== this.currentUser.id)) {
            this.showNotification('Email already exists!', 'error');
            return;
        }

        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        this.users[userIndex].name = name;
        this.users[userIndex].email = email;
        this.currentUser.name = name;
        this.currentUser.email = email;

        this.saveUsers();
        sessionStorage.setItem('studyflow_current_user', JSON.stringify(this.currentUser));
        this.updateUserDisplay();
        this.showNotification('Profile updated successfully!', 'success');
    }

    changePassword() {
        const newPassword = document.getElementById('changePassword').value;
        const confirmPassword = document.getElementById('confirmChangePassword').value;

        if (!newPassword || !confirmPassword) {
            this.showNotification('Please fill in all password fields!', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showNotification('Password must be at least 6 characters!', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showNotification('Passwords do not match!', 'error');
            return;
        }

        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        this.users[userIndex].password = this.hashPassword(newPassword);
        this.saveUsers();

        document.getElementById('changePassword').value = '';
        document.getElementById('confirmChangePassword').value = '';
        this.showNotification('Password changed successfully!', 'success');
    }

    deleteAccount() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            this.users = this.users.filter(u => u.id !== this.currentUser.id);
            this.saveUsers();
            this.logout();
        }
    }

    showMainApp() {
        document.getElementById('authSection').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        document.getElementById('profileSection').classList.add('hidden');
        this.updateUserDisplay();
        
        // Initialize study planner if it exists
        if (typeof studyPlanner !== 'undefined') {
            studyPlanner.loadUserData();
        }
    }

    showAuthSection() {
        document.getElementById('authSection').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
        document.getElementById('profileSection').classList.add('hidden');
        
        // Reset forms
        document.getElementById('loginFormEl').reset();
        document.getElementById('registerFormEl').reset();
        showLogin();
    }

    showProfile() {
        document.getElementById('authSection').classList.add('hidden');
        document.getElementById('mainApp').classList.add('hidden');
        document.getElementById('profileSection').classList.remove('hidden');
        
        // Populate profile form
        document.getElementById('updateName').value = this.currentUser.name;
        document.getElementById('updateEmail').value = this.currentUser.email;
        this.updateProfileDisplay();
    }

    updateUserDisplay() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('userEmail').textContent = this.currentUser.email;
        }
    }

    updateProfileDisplay() {
        if (this.currentUser) {
            document.getElementById('profileName').textContent = this.currentUser.name;
            document.getElementById('profileEmail').textContent = this.currentUser.email;
            document.getElementById('memberSince').textContent = new Date(this.currentUser.createdAt).toLocaleDateString();
        }
    }

    saveUsers() {
        localStorage.setItem('studyflow_users', JSON.stringify(this.users));
    }

    hashPassword(password) {
        // Simple hash for demo purposes (in a real app, use a proper hashing algorithm)
        return btoa(encodeURIComponent(password));
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification show ${type}`;

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Study Planner Class
class StudyPlanner {
    constructor() {
        this.authManager = authManager;
    }

    addSession() {
        const subject = document.getElementById('subject').value.trim();
        const topic = document.getElementById('topic').value.trim();
        const duration = parseInt(document.getElementById('duration').value);
        const priority = document.getElementById('priority').value;
        const notes = document.getElementById('notes').value.trim();

        if (!subject || !topic || isNaN(duration)) {
            this.authManager.showNotification('Please fill in all required fields!', 'error');
            return;
        }

        const session = {
            id: Date.now().toString(),
            subject,
            topic,
            duration,
            priority,
            notes,
            createdAt: new Date().toISOString(),
            completed: false
        };

        const userIndex = this.authManager.users.findIndex(u => u.id === this.authManager.currentUser.id);
        this.authManager.users[userIndex].sessions.push(session);
        this.authManager.saveUsers();
        
        // Update current user
        this.authManager.currentUser.sessions.push(session);
        sessionStorage.setItem('studyflow_current_user', JSON.stringify(this.authManager.currentUser));
        
        this.authManager.showNotification('Study session added successfully!', 'success');
        this.loadUserData();
        document.getElementById('sessionForm').reset();
    }

    loadUserData() {
        if (!this.authManager.currentUser) return;
        
        const sessions = this.authManager.currentUser.sessions || [];
        this.updateStats(sessions);
        this.renderSessions(sessions);
    }

    updateStats(sessions) {
        const totalSessions = sessions.length;
        const completedSessions = sessions.filter(s => s.completed).length;
        const totalMinutes = sessions.reduce((sum, session) => sum + (session.completed ? session.duration : 0), 0);
        const totalHours = (totalMinutes / 60).toFixed(1);
        
        // Calculate streak (simplified for demo)
        const streakDays = sessions.length > 0 ? Math.min(sessions.length, 7) : 0;

        document.getElementById('totalSessions').textContent = totalSessions;
        document.getElementById('completedSessions').textContent = completedSessions;
        document.getElementById('totalHours').textContent = totalHours;
        document.getElementById('streakDays').textContent = streakDays;
    }

    renderSessions(sessions) {
        const container = document.getElementById('sessionsContainer');
        
        if (sessions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <p>No study sessions yet. Add your first session above!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="sessions-grid">
                ${sessions.map(session => this.createSessionCard(session)).join('')}
            </div>
        `;

        // Add event listeners to buttons
        sessions.forEach(session => {
            const completeBtn = document.getElementById(`complete-${session.id}`);
            if (completeBtn) {
                completeBtn.addEventListener('click', () => this.toggleSessionComplete(session.id));
            }
            
            const deleteBtn = document.getElementById(`delete-${session.id}`);
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => this.deleteSession(session.id));
            }
        });
    }

    createSessionCard(session) {
        return `
            <div class="session-card">
                <div class="session-header">
                    <div class="session-title">${session.subject}: ${session.topic}</div>
                    <div class="session-priority priority-${session.priority}">
                        ${session.priority.charAt(0).toUpperCase() + session.priority.slice(1)}
                    </div>
                </div>
                <div class="session-details">
                    <p>Duration: ${session.duration} minutes</p>
                    <p>${session.notes || 'No additional notes'}</p>
                    <p>Added: ${new Date(session.createdAt).toLocaleDateString()}</p>
                </div>
                <div class="session-progress">
                    <div class="progress-fill" style="width: ${session.completed ? '100%' : '0%'}"></div>
                </div>
                <div class="session-actions">
                    <button id="complete-${session.id}" class="btn-small ${session.completed ? 'btn-success' : ''}">
                        <i class="fas fa-${session.completed ? 'check' : 'hourglass'}"></i> 
                        ${session.completed ? 'Completed' : 'Mark Complete'}
                    </button>
                    <button id="delete-${session.id}" class="btn-small btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }

    toggleSessionComplete(sessionId) {
        const userIndex = this.authManager.users.findIndex(u => u.id === this.authManager.currentUser.id);
        const sessionIndex = this.authManager.users[userIndex].sessions.findIndex(s => s.id === sessionId);
        
        if (sessionIndex !== -1) {
            this.authManager.users[userIndex].sessions[sessionIndex].completed = 
                !this.authManager.users[userIndex].sessions[sessionIndex].completed;
            this.authManager.saveUsers();
            
            // Update current user
            const currentSessionIndex = this.authManager.currentUser.sessions.findIndex(s => s.id === sessionId);
            if (currentSessionIndex !== -1) {
                this.authManager.currentUser.sessions[currentSessionIndex].completed = 
                    this.authManager.users[userIndex].sessions[sessionIndex].completed;
                sessionStorage.setItem('studyflow_current_user', JSON.stringify(this.authManager.currentUser));
            }
            
            this.loadUserData();
            this.authManager.showNotification('Session updated!', 'success');
        }
    }

    deleteSession(sessionId) {
        if (confirm('Are you sure you want to delete this session?')) {
            const userIndex = this.authManager.users.findIndex(u => u.id === this.authManager.currentUser.id);
            this.authManager.users[userIndex].sessions = 
                this.authManager.users[userIndex].sessions.filter(s => s.id !== sessionId);
            this.authManager.saveUsers();
            
            // Update current user
            this.authManager.currentUser.sessions = 
                this.authManager.currentUser.sessions.filter(s => s.id !== sessionId);
            sessionStorage.setItem('studyflow_current_user', JSON.stringify(this.authManager.currentUser));
            
            this.loadUserData();
            this.authManager.showNotification('Session deleted!', 'success');
        }
    }
}

// Helper functions to switch forms
function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('registerTab').classList.remove('active');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('registerTab').classList.add('active');
}

function showTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Deactivate all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Activate selected tab
    document.getElementById(`${tabId}Tab`).classList.add('active');
    document.querySelector(`.tab[onclick="showTab('${tabId}')"]`).classList.add('active');
}

// Global functions
function logout() {
    authManager.logout();
}

function showProfile() {
    authManager.showProfile();
}

function showDashboard() {
    authManager.showMainApp();
}

function changePassword() {
    authManager.changePassword();
}

function deleteAccount() {
    authManager.deleteAccount();
}

// Initialize the app
const authManager = new AuthManager();
const studyPlanner = new StudyPlanner();