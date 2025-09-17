document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Load user's subjects
    const users = JSON.parse(localStorage.getItem('studyPlanUsers')) || [];
    const user = users.find(u => u.id === currentUser.id);
    
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    // Display subjects
    function renderSubjects() {
        const container = document.getElementById('subjectsContainer');
        container.innerHTML = '';
        
        if (user.subjects.length === 0) {
            container.innerHTML = '<p>No subjects added yet.</p>';
            return;
        }
        
        user.subjects.forEach(subject => {
            const subjectEl = document.createElement('div');
            subjectEl.className = 'subject-card';
            subjectEl.innerHTML = `
                <div class="subject-info">
                    <h3>${subject.name}</h3>
                    <p>${subject.hours} hours per week</p>
                </div>
                <div class="subject-actions">
                    <button class="btn" onclick="editSubject('${subject.id}')">Edit</button>
                    <button class="btn" onclick="deleteSubject('${subject.id}')">Delete</button>
                </div>
            `;
            container.appendChild(subjectEl);
        });
    }
    
    // Add new subject
    document.getElementById('subjectForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('subjectName').value;
        const hours = document.getElementById('studyHours').value;
        
        const newSubject = {
            id: Date.now().toString(),
            name,
            hours
        };
        
        user.subjects.push(newSubject);
        
        // Update in storage
        const userIndex = users.findIndex(u => u.id === user.id);
        users[userIndex] = user;
        localStorage.setItem('studyPlanUsers', JSON.stringify(users));
        
        // Update current user in session
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        
        // Reset form and update display
        document.getElementById('subjectForm').reset();
        renderSubjects();
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', function() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
    
    // Initial render
    renderSubjects();
});

// Global functions for subject actions
function editSubject(id) {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const subject = currentUser.subjects.find(s => s.id === id);
    
    const newName = prompt('Edit subject name:', subject.name);
    const newHours = prompt('Edit study hours:', subject.hours);
    
    if (newName && newHours) {
        subject.name = newName;
        subject.hours = newHours;
        
        // Update in storage
        const users = JSON.parse(localStorage.getItem('studyPlanUsers')) || [];
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        users[userIndex] = currentUser;
        localStorage.setItem('studyPlanUsers', JSON.stringify(users));
        
        // Reload
        window.location.reload();
    }
}

function deleteSubject(id) {
    if (confirm('Are you sure you want to delete this subject?')) {
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        currentUser.subjects = currentUser.subjects.filter(s => s.id !== id);
        
        // Update in storage
        const users = JSON.parse(localStorage.getItem('studyPlanUsers')) || [];
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        users[userIndex] = currentUser;
        localStorage.setItem('studyPlanUsers', JSON.stringify(users));
        
        // Reload
        window.location.reload();
    }
}