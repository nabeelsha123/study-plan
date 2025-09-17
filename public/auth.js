// User data storage
const users = JSON.parse(localStorage.getItem('studyPlanUsers')) || [];

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user in session
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        alert('Invalid email or password');
    }
});

// Simple registration for demo (would normally have a separate register page)
document.getElementById('showRegister').addEventListener('click', function(e) {
    e.preventDefault();
    const email = prompt('Enter your email:');
    const password = prompt('Enter your password:');
    
    if (email && password) {
        const newUser = {
            id: Date.now().toString(),
            email,
            password,
            subjects: []
        };
        
        users.push(newUser);
        localStorage.setItem('studyPlanUsers', JSON.stringify(users));
        alert('Registration successful! Please login.');
    }
});