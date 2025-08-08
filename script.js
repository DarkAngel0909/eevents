// Global state management
let currentUser = null;
let currentView = 'list';
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadSampleData();
});

function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLanding();
    }
}

function setupEventListeners() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Signup form
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
    
    // Create event form
    document.getElementById('create-event-form').addEventListener('submit', handleCreateEvent);
    
    // Profile form
    document.getElementById('profile-form').addEventListener('submit', handleUpdateProfile);
}

// Sample data initialization
function loadSampleData() {
    if (!localStorage.getItem('events')) {
        const sampleEvents = [
            {
                id: 1,
                title: 'Web Development Workshop',
                description: 'Learn modern web development techniques with HTML, CSS, and JavaScript',
                type: 'workshop',
                date: '2024-01-15',
                time: '14:00',
                venue: 'Computer Lab A',
                capacity: 30,
                organizer: 'admin@school.edu',
                registrations: [],
                attendance: []
            },
            {
                id: 2,
                title: 'Science Club Meeting',
                description: 'Monthly meeting to discuss upcoming science fair projects',
                type: 'club',
                date: '2024-01-20',
                time: '15:30',
                venue: 'Science Building Room 201',
                capacity: 25,
                organizer: 'admin@school.edu',
                registrations: [],
                attendance: []
            },
            {
                id: 3,
                title: 'Career Guidance Seminar',
                description: 'Expert advice on career planning and job market trends',
                type: 'seminar',
                date: '2024-01-25',
                time: '10:00',
                venue: 'Main Auditorium',
                capacity: 100,
                organizer: 'admin@school.edu',
                registrations: [],
                attendance: []
            }
        ];
        localStorage.setItem('events', JSON.stringify(sampleEvents));
    }
    
    if (!localStorage.getItem('users')) {
        const sampleUsers = [
            {
                id: 1,
                name: 'Admin User',
                email: 'admin@school.edu',
                studentId: 'ADMIN001',
                role: 'admin',
                password: 'admin123'
            }
        ];
        localStorage.setItem('users', JSON.stringify(sampleUsers));
    }
}

// Page navigation functions
function showLanding() {
    hideAllPages();
    document.getElementById('landing-page').classList.add('active');
}

function showLogin() {
    hideAllPages();
    document.getElementById('login-page').classList.add('active');
}

function showSignup() {
    hideAllPages();
    document.getElementById('signup-page').classList.add('active');
}

function showDashboard() {
    hideAllPages();
    if (currentUser.role === 'student') {
        document.getElementById('student-dashboard').classList.add('active');
        document.getElementById('user-name').textContent = `Welcome, ${currentUser.name}`;
        loadStudentData();
    } else {
        document.getElementById('organizer-dashboard').classList.add('active');
        document.getElementById('organizer-name').textContent = `Welcome, ${currentUser.name}`;
        loadOrganizerData();
    }
}

function hideAllPages() {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
}

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => (u.email === email || u.studentId === email) && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showMessage('Login successful!', 'success');
        setTimeout(() => {
            showDashboard();
        }, 1000);
    } else {
        showMessage('Invalid credentials. Please try again.', 'error');
    }
}

function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const studentId = document.getElementById('signup-student-id').value;
    const role = document.getElementById('signup-role').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.email === email || u.studentId === studentId)) {
        showMessage('User with this email or student ID already exists!', 'error');
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        name,
        email,
        studentId,
        role,
        password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showMessage('Account created successfully! Please login.', 'success');
    setTimeout(() => {
        showLogin();
    }, 2000);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLanding();
}

// Student dashboard functions
function showStudentSection(section) {
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.target.classList.add('active');
    
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
    
    // Show selected section
    document.getElementById(`student-${section}`).classList.add('active');
    
    // Load section-specific data
    switch(section) {
        case 'events':
            loadEvents();
            break;
        case 'registered':
            loadRegisteredEvents();
            break;
        case 'qr-codes':
            loadQRCodes();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

function loadStudentData() {
    loadEvents();
    loadRegisteredEvents();
    loadQRCodes();
    loadProfile();
}

function loadEvents() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const eventsContainer = document.getElementById('events-list');
    
    eventsContainer.innerHTML = '';
    
    events.forEach(event => {
        const eventCard = createEventCard(event, 'student');
        eventsContainer.appendChild(eventCard);
    });
}

function loadRegisteredEvents() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const registeredContainer = document.getElementById('registered-events');
    
    registeredContainer.innerHTML = '';
    
    const registeredEvents = events.filter(event => 
        event.registrations.includes(currentUser.studentId)
    );
    
    if (registeredEvents.length === 0) {
        registeredContainer.innerHTML = '<p>You have not registered for any events yet.</p>';
        return;
    }
    
    registeredEvents.forEach(event => {
        const eventCard = createEventCard(event, 'registered');
        registeredContainer.appendChild(eventCard);
    });
}

function loadQRCodes() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const qrContainer = document.getElementById('qr-codes-list');
    
    qrContainer.innerHTML = '';
    
    const registeredEvents = events.filter(event => 
        event.registrations.includes(currentUser.studentId)
    );
    
    if (registeredEvents.length === 0) {
        qrContainer.innerHTML = '<p>No QR codes available. Register for events to get QR codes.</p>';
        return;
    }
    
    registeredEvents.forEach(event => {
        const qrCard = createQRCard(event);
        qrContainer.appendChild(qrCard);
    });
}

function loadProfile() {
    document.getElementById('profile-name').value = currentUser.name;
    document.getElementById('profile-email').value = currentUser.email;
    document.getElementById('profile-student-id').value = currentUser.studentId;
}

// Organizer dashboard functions
function showOrganizerSection(section) {
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.target.classList.add('active');
    
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
    
    // Show selected section
    document.getElementById(`organizer-${section}`).classList.add('active');
    
    // Load section-specific data
    switch(section) {
        case 'overview':
            loadOverview();
            break;
        case 'events':
            loadOrganizerEvents();
            break;
        case 'create':
            // Form is already loaded
            break;
        case 'scanner':
            // Scanner is ready
            break;
        case 'reports':
            loadReports();
            break;
    }
}

function loadOrganizerData() {
    loadOverview();
    loadOrganizerEvents();
    loadReports();
}

function loadOverview() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const userEvents = events.filter(event => event.organizer === currentUser.email);
    
    let totalRegistrations = 0;
    let totalAttendance = 0;
    
    userEvents.forEach(event => {
        totalRegistrations += event.registrations.length;
        totalAttendance += event.attendance.length;
    });
    
    document.getElementById('total-events').textContent = userEvents.length;
    document.getElementById('total-registrations').textContent = totalRegistrations;
    document.getElementById('total-attendance').textContent = totalAttendance;
}

function loadOrganizerEvents() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const userEvents = events.filter(event => event.organizer === currentUser.email);
    const eventsContainer = document.getElementById('organizer-events-list');
    
    eventsContainer.innerHTML = '';
    
    if (userEvents.length === 0) {
        eventsContainer.innerHTML = '<p>You have not created any events yet.</p>';
        return;
    }
    
    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Event Title</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Registrations</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            ${userEvents.map(event => `
                <tr>
                    <td>${event.title}</td>
                    <td>${formatDate(event.date)}</td>
                    <td>${event.venue}</td>
                    <td>${event.registrations.length}/${event.capacity}</td>
                    <td>
                        <button class="btn btn-small" onclick="viewEventDetails(${event.id})">View</button>
                        <button class="btn btn-small btn-outline" onclick="editEvent(${event.id})">Edit</button>
                    </td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    eventsContainer.appendChild(table);
}

function loadReports() {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const userEvents = events.filter(event => event.organizer === currentUser.email);
    const reportSelect = document.getElementById('report-event');
    
    reportSelect.innerHTML = '<option value="">Select Event</option>';
    
    userEvents.forEach(event => {
        const option = document.createElement('option');
        option.value = event.id;
        option.textContent = event.title;
        reportSelect.appendChild(option);
    });
}

// Event management functions
function handleCreateEvent(e) {
    e.preventDefault();
    
    const title = document.getElementById('event-title').value;
    const type = document.getElementById('event-type').value;
    const description = document.getElementById('event-description').value;
    const date = document.getElementById('event-date').value;
    const time = document.getElementById('event-time').value;
    const venue = document.getElementById('event-venue').value;
    const capacity = parseInt(document.getElementById('event-capacity').value);
    
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    
    const newEvent = {
        id: events.length + 1,
        title,
        type,
        description,
        date,
        time,
        venue,
        capacity,
        organizer: currentUser.email,
        registrations: [],
        attendance: []
    };
    
    events.push(newEvent);
    localStorage.setItem('events', JSON.stringify(events));
    
    showMessage('Event created successfully!', 'success');
    
    // Reset form
    document.getElementById('create-event-form').reset();
    
    // Refresh organizer data
    loadOrganizerData();
}

function registerForEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const event = events.find(e => e.id === eventId);
    
    if (!event) {
        showMessage('Event not found!', 'error');
        return;
    }
    
    if (event.registrations.includes(currentUser.studentId)) {
        showMessage('You are already registered for this event!', 'error');
        return;
    }
    
    if (event.registrations.length >= event.capacity) {
        showMessage('Event is full!', 'error');
        return;
    }
    
    event.registrations.push(currentUser.studentId);
    localStorage.setItem('events', JSON.stringify(events));
    
    showMessage('Successfully registered for the event!', 'success');
    
    // Refresh student data
    loadStudentData();
}

function unregisterFromEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const event = events.find(e => e.id === eventId);
    
    if (!event) {
        showMessage('Event not found!', 'error');
        return;
    }
    
    const index = event.registrations.indexOf(currentUser.studentId);
    if (index > -1) {
        event.registrations.splice(index, 1);
        localStorage.setItem('events', JSON.stringify(events));
        showMessage('Successfully unregistered from the event!', 'success');
        loadStudentData();
    }
}

// QR Code functions
function generateQRCode(eventId) {
    const qrData = JSON.stringify({
        studentId: currentUser.studentId,
        eventId: eventId,
        timestamp: new Date().toISOString()
    });
    
    const canvas = document.createElement('canvas');
    QRCode.toCanvas(canvas, qrData, { width: 200 }, function (error) {
        if (error) {
            console.error(error);
            return;
        }
        
        // Show QR code in modal
        const modal = document.getElementById('qr-modal');
        const content = document.getElementById('qr-content');
        
        content.innerHTML = `
            <h3>QR Code for Event Check-in</h3>
            <div class="qr-code" style="text-align: center; margin: 2rem 0;">
                ${canvas.outerHTML}
            </div>
            <p><strong>Student ID:</strong> ${currentUser.studentId}</p>
            <p><strong>Name:</strong> ${currentUser.name}</p>
            <p>Show this QR code to the event organizer for check-in.</p>
        `;
        
        modal.style.display = 'block';
    });
}

function processQRCode() {
    const qrInput = document.getElementById('qr-input').value;
    const resultDiv = document.getElementById('scan-result');
    
    if (!qrInput) {
        showScanResult('Please enter QR code data', 'error');
        return;
    }
    
    try {
        const qrData = JSON.parse(qrInput);
        const { studentId, eventId } = qrData;
        
        const events = JSON.parse(localStorage.getItem('events') || '[]');
        const event = events.find(e => e.id == eventId);
        
        if (!event) {
            showScanResult('Event not found!', 'error');
            return;
        }
        
        if (!event.registrations.includes(studentId)) {
            showScanResult('Student is not registered for this event!', 'error');
            return;
        }
        
        if (event.attendance.includes(studentId)) {
            showScanResult('Student already checked in!', 'error');
            return;
        }
        
        // Mark attendance
        event.attendance.push(studentId);
        localStorage.setItem('events', JSON.stringify(events));
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const student = users.find(u => u.studentId === studentId);
        
        showScanResult(`Successfully checked in: ${student ? student.name : studentId}`, 'success');
        
        // Clear input
        document.getElementById('qr-input').value = '';
        
        // Refresh organizer data
        loadOrganizerData();
        
    } catch (error) {
        showScanResult('Invalid QR code format!', 'error');
    }
}

function showScanResult(message, type) {
    const resultDiv = document.getElementById('scan-result');
    resultDiv.textContent = message;
    resultDiv.className = `scan-result ${type}`;
}

// Report generation
function generateReport() {
    const eventId = document.getElementById('report-event').value;
    
    if (!eventId) {
        showMessage('Please select an event', 'error');
        return;
    }
    
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const event = events.find(e => e.id == eventId);
    
    if (!event) {
        showMessage('Event not found!', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const reportContent = document.getElementById('report-content');
    
    const registeredStudents = event.registrations.map(studentId => {
        const student = users.find(u => u.studentId === studentId);
        return {
            studentId,
            name: student ? student.name : 'Unknown',
            attended: event.attendance.includes(studentId)
        };
    });
    
    const attendanceRate = event.registrations.length > 0 
        ? ((event.attendance.length / event.registrations.length) * 100).toFixed(1)
        : 0;
    
    reportContent.innerHTML = `
        <h3>Attendance Report: ${event.title}</h3>
        <div class="report-summary">
            <p><strong>Date:</strong> ${formatDate(event.date)} at ${event.time}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Total Registered:</strong> ${event.registrations.length}</p>
            <p><strong>Total Attended:</strong> ${event.attendance.length}</p>
            <p><strong>Attendance Rate:</strong> ${attendanceRate}%</p>
        </div>
        
        <h4>Student List</h4>
        <table class="table">
            <thead>
                <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${registeredStudents.map(student => `
                    <tr>
                        <td>${student.studentId}</td>
                        <td>${student.name}</td>
                        <td>
                            <span class="status ${student.attended ? 'attended' : 'absent'}">
                                ${student.attended ? 'Attended' : 'Absent'}
                            </span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        
        <button class="btn btn-primary" onclick="exportReport()">Export to PDF</button>
    `;
}

// Calendar functions
function toggleView(view) {
    currentView = view;
    
    const calendarView = document.getElementById('events-calendar');
    const listView = document.getElementById('events-list');
    const buttons = document.querySelectorAll('.view-toggle .btn');
    
    buttons.forEach(btn => btn.classList.remove('btn-primary'));
    
    if (view === 'calendar') {
        calendarView.style.display = 'block';
        listView.style.display = 'none';
        event.target.classList.add('btn-primary');
        generateCalendar();
    } else {
        calendarView.style.display = 'none';
        listView.style.display = 'grid';
        event.target.classList.add('btn-primary');
    }
}

function generateCalendar() {
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    document.getElementById('calendar-month').textContent = 
        `${monthNames[currentMonth]} ${currentYear}`;
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const calendarGrid = document.getElementById('calendar-grid');
    calendarGrid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = 'bold';
        dayHeader.style.textAlign = 'center';
        dayHeader.style.padding = '0.5rem';
        dayHeader.style.background = '#f8f9fa';
        calendarGrid.appendChild(dayHeader);
    });
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day other-month';
        calendarGrid.appendChild(emptyDay);
    }
    
    // Add days of the month
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const today = new Date();
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        const dayDate = new Date(currentYear, currentMonth, day);
        const dateString = dayDate.toISOString().split('T')[0];
        
        if (today.toDateString() === dayDate.toDateString()) {
            dayElement.classList.add('today');
        }
        
        dayElement.innerHTML = `<div>${day}</div>`;
        
        // Add events for this day
        const dayEvents = events.filter(event => event.date === dateString);
        dayEvents.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'calendar-event';
            eventElement.textContent = event.title;
            eventElement.onclick = () => viewEventDetails(event.id);
            dayElement.appendChild(eventElement);
        });
        
        calendarGrid.appendChild(dayElement);
    }
}

function previousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    generateCalendar();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    generateCalendar();
}

// Helper functions
function createEventCard(event, type) {
    const card = document.createElement('div');
    card.className = 'event-card';
    
    const isRegistered = event.registrations.includes(currentUser.studentId);
    const isFull = event.registrations.length >= event.capacity;
    
    card.innerHTML = `
        <div class="event-header">
            <span class="event-type">${event.type}</span>
        </div>
        <h3 class="event-title">${event.title}</h3>
        <p class="event-description">${event.description}</p>
        <div class="event-details">
            <div class="event-detail">
                <i class="fas fa-calendar"></i>
                <span>${formatDate(event.date)}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-clock"></i>
                <span>${event.time}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-map-marker-alt"></i>
                <span>${event.venue}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-users"></i>
                <span>${event.registrations.length}/${event.capacity} registered</span>
            </div>
        </div>
        <div class="event-actions">
            ${type === 'student' ? (
                isRegistered 
                    ? `<button class="btn btn-outline" onclick="unregisterFromEvent(${event.id})">Unregister</button>`
                    : `<button class="btn btn-primary" onclick="registerForEvent(${event.id})" ${isFull ? 'disabled' : ''}>${isFull ? 'Full' : 'Register'}</button>`
            ) : type === 'registered' ? (
                `<button class="btn btn-primary" onclick="generateQRCode(${event.id})">Get QR Code</button>
                 <button class="btn btn-outline" onclick="unregisterFromEvent(${event.id})">Unregister</button>`
            ) : ''}
            <button class="btn btn-outline" onclick="viewEventDetails(${event.id})">View Details</button>
        </div>
    `;
    
    return card;
}

function createQRCard(event) {
    const card = document.createElement('div');
    card.className = 'qr-card';
    
    card.innerHTML = `
        <h4>${event.title}</h4>
        <p>${formatDate(event.date)} at ${event.time}</p>
        <button class="btn btn-primary" onclick="generateQRCode(${event.id})">Generate QR Code</button>
    `;
    
    return card;
}

function viewEventDetails(eventId) {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const event = events.find(e => e.id === eventId);
    
    if (!event) {
        showMessage('Event not found!', 'error');
        return;
    }
    
    const modal = document.getElementById('event-modal');
    const content = document.getElementById('event-details');
    
    const isRegistered = event.registrations.includes(currentUser.studentId);
    const isFull = event.registrations.length >= event.capacity;
    
    content.innerHTML = `
        <h2>${event.title}</h2>
        <div class="event-type" style="margin-bottom: 1rem;">
            <span class="event-type">${event.type}</span>
        </div>
        <p style="margin-bottom: 2rem;">${event.description}</p>
        
        <div class="event-details" style="margin-bottom: 2rem;">
            <div class="event-detail">
                <i class="fas fa-calendar"></i>
                <span><strong>Date:</strong> ${formatDate(event.date)}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-clock"></i>
                <span><strong>Time:</strong> ${event.time}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-map-marker-alt"></i>
                <span><strong>Venue:</strong> ${event.venue}</span>
            </div>
            <div class="event-detail">
                <i class="fas fa-users"></i>
                <span><strong>Capacity:</strong> ${event.registrations.length}/${event.capacity}</span>
            </div>
        </div>
        
        ${currentUser.role === 'student' ? `
            <div class="event-actions">
                ${isRegistered 
                    ? `<button class="btn btn-outline" onclick="unregisterFromEvent(${event.id}); closeModal();">Unregister</button>
                       <button class="btn btn-primary" onclick="generateQRCode(${event.id})">Get QR Code</button>`
                    : `<button class="btn btn-primary" onclick="registerForEvent(${event.id}); closeModal();" ${isFull ? 'disabled' : ''}>${isFull ? 'Event Full' : 'Register Now'}</button>`
                }
            </div>
        ` : ''}
    `;
    
    modal.style.display = 'block';
}

function editEvent(eventId) {
    // This would open an edit form - simplified for demo
    showMessage('Edit functionality would be implemented here', 'success');
}

function exportReport() {
    // This would generate a PDF - simplified for demo
    showMessage('Report export functionality would be implemented here', 'success');
}

function handleUpdateProfile(e) {
    e.preventDefault();
    
    const name = document.getElementById('profile-name').value;
    const email = document.getElementById('profile-email').value;
    
    // Update current user
    currentUser.name = name;
    currentUser.email = email;
    
    // Update in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex > -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    showMessage('Profile updated successfully!', 'success');
}

function closeModal() {
    document.getElementById('event-modal').style.display = 'none';
}

function closeQRModal() {
    document.getElementById('qr-modal').style.display = 'none';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function showMessage(message, type) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert at top of current page
    const activePage = document.querySelector('.page.active');
    if (activePage) {
        activePage.insertBefore(messageDiv, activePage.firstChild);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 5000);
    }
}

// Close modals when clicking outside
window.onclick = function(event) {
    const eventModal = document.getElementById('event-modal');
    const qrModal = document.getElementById('qr-modal');
    
    if (event.target === eventModal) {
        eventModal.style.display = 'none';
    }
    
    if (event.target === qrModal) {
        qrModal.style.display = 'none';
    }
}

// Initialize calendar on load
document.addEventListener('DOMContentLoaded', function() {
    generateCalendar();
});
