// ===================================
// GLOBAL VARIABLES & STATE
// ===================================
let currentDate = new Date();
let selectedDate = null;
let routineTasks = [];
let dailyData = {};

// Motivational Quotes
const motivationalQuotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
    "It does not matter how slowly you go as long as you do not stop. - Confucius",
    "Everything you've ever wanted is on the other side of fear. - George Addair",
    "Believe in yourself. You are braver than you think, more talented than you know, and capable of more than you imagine.",
    "The only impossible journey is the one you never begin. - Tony Robbins",
    "Your limitation—it's only your imagination.",
    "Push yourself, because no one else is going to do it for you.",
    "Great things never come from comfort zones.",
    "Dream it. Wish it. Do it.",
    "Success doesn't just find you. You have to go out and get it.",
    "The harder you work for something, the greater you'll feel when you achieve it.",
    "Don't stop when you're tired. Stop when you're done.",
    "Wake up with determination. Go to bed with satisfaction.",
    "Do something today that your future self will thank you for.",
    "Little things make big days.",
    "It's going to be hard, but hard does not mean impossible.",
    "Don't wait for opportunity. Create it."
];

// ===================================
// INITIALIZATION
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    displayMotivationalQuote();
    renderCalendar();
    updateStreakDisplay();
    setupEventListeners();
});

// ===================================
// LOCAL STORAGE FUNCTIONS
// ===================================
function loadFromLocalStorage() {
    // Load routine tasks
    const savedRoutine = localStorage.getItem('routineTasks');
    if (savedRoutine) {
        routineTasks = JSON.parse(savedRoutine);
    }

    // Load daily data
    const savedDailyData = localStorage.getItem('dailyData');
    if (savedDailyData) {
        dailyData = JSON.parse(savedDailyData);
    }
}

function saveToLocalStorage() {
    localStorage.setItem('routineTasks', JSON.stringify(routineTasks));
    localStorage.setItem('dailyData', JSON.stringify(dailyData));
}

// ===================================
// MOTIVATIONAL QUOTE
// ===================================
function displayMotivationalQuote() {
    const quoteElement = document.getElementById('motivationQuote');
    const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    quoteElement.textContent = `"${randomQuote}"`;
}

// ===================================
// CALENDAR RENDERING
// ===================================
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('calendarMonthYear').textContent = `${monthNames[month]} ${year}`;
    
    // Get calendar days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    
    const firstDayIndex = firstDay.getDay();
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    // Previous month days
    for (let i = firstDayIndex; i > 0; i--) {
        const dayDiv = createDayElement(prevLastDayDate - i + 1, 'other-month', year, month - 1);
        calendarDays.appendChild(dayDiv);
    }
    
    // Current month days
    for (let day = 1; day <= lastDayDate; day++) {
        const dayDiv = createDayElement(day, '', year, month);
        calendarDays.appendChild(dayDiv);
    }
    
    // Next month days
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells; // 6 rows × 7 days
    for (let day = 1; day <= remainingCells; day++) {
        const dayDiv = createDayElement(day, 'other-month', year, month + 1);
        calendarDays.appendChild(dayDiv);
    }
}

function createDayElement(day, className, year, month) {
    const dayDiv = document.createElement('div');
    dayDiv.className = `calendar-day ${className}`;
    
    const dateStr = formatDate(new Date(year, month, day));
    const today = formatDate(new Date());
    
    // Check if today
    if (dateStr === today && !className) {
        dayDiv.classList.add('today');
    }
    
    // Check if important
    if (dailyData[dateStr] && dailyData[dateStr].important) {
        dayDiv.classList.add('important');
    }
    
    // Day number
    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    dayDiv.appendChild(dayNumber);
    
    // Star indicator
    if (dailyData[dateStr] && dailyData[dateStr].important) {
        const star = document.createElement('div');
        star.className = 'day-star';
        star.textContent = '⭐';
        dayDiv.appendChild(star);
    }
    
    // Progress indicator
    if (dailyData[dateStr] && dailyData[dateStr].tasks) {
        const progress = calculateDayProgress(dateStr);
        if (progress > 0) {
            const progressDiv = document.createElement('div');
            progressDiv.className = 'day-progress';
            progressDiv.textContent = `${progress}%`;
            dayDiv.appendChild(progressDiv);
            
            if (progress === 100) {
                const indicator = document.createElement('div');
                indicator.className = 'day-indicator';
                dayDiv.appendChild(indicator);
            }
        }
    }
    
    // Click event
    if (!className) {
        dayDiv.addEventListener('click', () => openDailyPanel(new Date(year, month, day)));
    }
    
    return dayDiv;
}

// ===================================
// DATE UTILITIES
// ===================================
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateReadable(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// ===================================
// PROGRESS CALCULATION
// ===================================
function calculateDayProgress(dateStr) {
    if (!dailyData[dateStr] || !dailyData[dateStr].tasks) return 0;
    
    const tasks = dailyData[dateStr].tasks;
    if (tasks.length === 0) return 0;
    
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
}

// ===================================
// STREAK CALCULATION
// ===================================
function calculateStreak() {
    let streak = 0;
    let checkDate = new Date();
    
    while (true) {
        const dateStr = formatDate(checkDate);
        const progress = calculateDayProgress(dateStr);
        
        if (progress === 100) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

function updateStreakDisplay() {
    const streak = calculateStreak();
    document.getElementById('streakNumber').textContent = streak;
    
    // Calculate total completed tasks
    let totalCompleted = 0;
    for (let dateStr in dailyData) {
        if (dailyData[dateStr].tasks) {
            totalCompleted += dailyData[dateStr].tasks.filter(t => t.completed).length;
        }
    }
    document.getElementById('totalCompleted').textContent = totalCompleted;
}

// ===================================
// DAILY PANEL
// ===================================
function openDailyPanel(date) {
    selectedDate = date;
    const dateStr = formatDate(date);
    
    // Initialize daily data if doesn't exist
    if (!dailyData[dateStr]) {
        dailyData[dateStr] = {
            tasks: routineTasks.map(task => ({
                text: task,
                completed: false,
                type: 'routine'
            })),
            notes: '',
            important: false
        };
    }
    
    // Update modal title
    document.getElementById('dailyPanelDate').textContent = formatDateReadable(date);
    
    // Update star button
    const starBtn = document.getElementById('starDayBtn');
    if (dailyData[dateStr].important) {
        starBtn.classList.add('starred');
    } else {
        starBtn.classList.remove('starred');
    }
    
    // Render tasks
    renderDailyTasks(dateStr);
    
    // Load notes
    document.getElementById('dailyNotesTextarea').value = dailyData[dateStr].notes || '';
    
    // Update progress
    updateDailyProgress(dateStr);
    
    // Show modal
    showModal('dailyPanelModal');
}

function renderDailyTasks(dateStr) {
    const tasksList = document.getElementById('dailyTasksList');
    tasksList.innerHTML = '';
    
    if (!dailyData[dateStr].tasks || dailyData[dateStr].tasks.length === 0) {
        tasksList.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No tasks for today. Add your routine tasks or create custom ones!</p>';
        return;
    }
    
    dailyData[dateStr].tasks.forEach((task, index) => {
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(dateStr, index));
        
        const taskText = document.createElement('div');
        taskText.className = 'task-text';
        taskText.textContent = task.text;
        
        const taskType = document.createElement('span');
        taskType.className = 'task-type';
        taskType.textContent = task.type === 'routine' ? '🔄 Routine' : '✨ Custom';
        
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskText);
        taskItem.appendChild(taskType);
        
        if (task.type === 'custom') {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '🗑️';
            deleteBtn.addEventListener('click', () => deleteCustomTask(dateStr, index));
            taskItem.appendChild(deleteBtn);
        }
        
        tasksList.appendChild(taskItem);
    });
}

function toggleTask(dateStr, index) {
    dailyData[dateStr].tasks[index].completed = !dailyData[dateStr].tasks[index].completed;
    saveToLocalStorage();
    renderDailyTasks(dateStr);
    updateDailyProgress(dateStr);
    renderCalendar();
    updateStreakDisplay();
}

function updateDailyProgress(dateStr) {
    const progress = calculateDayProgress(dateStr);
    document.getElementById('progressPercentage').textContent = `${progress}%`;
    document.getElementById('progressFill').style.width = `${progress}%`;
}

function deleteCustomTask(dateStr, index) {
    if (confirm('Are you sure you want to delete this custom task?')) {
        dailyData[dateStr].tasks.splice(index, 1);
        saveToLocalStorage();
        renderDailyTasks(dateStr);
        updateDailyProgress(dateStr);
        renderCalendar();
    }
}

// ===================================
// ROUTINE SETUP MODAL
// ===================================
function openRoutineSetup() {
    renderRoutineList();
    showModal('routineSetupModal');
}

function renderRoutineList() {
    const routineList = document.getElementById('routineTasksList');
    routineList.innerHTML = '';
    
    if (routineTasks.length === 0) {
        routineList.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No routine tasks yet. Add your daily tasks above!</p>';
        return;
    }
    
    routineTasks.forEach((task, index) => {
        const routineItem = document.createElement('div');
        routineItem.className = 'routine-item';
        
        const taskText = document.createElement('div');
        taskText.className = 'routine-item-text';
        taskText.textContent = task;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Delete';
        deleteBtn.addEventListener('click', () => deleteRoutineTask(index));
        
        routineItem.appendChild(taskText);
        routineItem.appendChild(deleteBtn);
        routineList.appendChild(routineItem);
    });
}

function addRoutineTask() {
    const input = document.getElementById('newRoutineTaskInput');
    const taskText = input.value.trim();
    
    if (taskText === '') {
        alert('Please enter a task name!');
        return;
    }
    
    routineTasks.push(taskText);
    input.value = '';
    renderRoutineList();
}

function deleteRoutineTask(index) {
    if (confirm('Delete this routine task? It will be removed from all future days.')) {
        routineTasks.splice(index, 1);
        renderRoutineList();
    }
}

function saveRoutine() {
    saveToLocalStorage();
    alert('✅ Routine saved successfully!');
    closeModal('routineSetupModal');
}

// ===================================
// WEEKLY SUMMARY
// ===================================
function openWeeklySummary() {
    calculateWeeklySummary();
    showModal('weeklySummaryModal');
}

function calculateWeeklySummary() {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    
    let totalTasks = 0;
    let completedTasks = 0;
    const weeklyDetails = document.getElementById('weeklyDetailsContent');
    weeklyDetails.innerHTML = '';
    
    for (let i = 0; i < 7; i++) {
        const checkDate = new Date(weekStart);
        checkDate.setDate(weekStart.getDate() + i);
        const dateStr = formatDate(checkDate);
        
        const dayData = dailyData[dateStr];
        if (dayData && dayData.tasks) {
            totalTasks += dayData.tasks.length;
            completedTasks += dayData.tasks.filter(t => t.completed).length;
            
            const dayDiv = document.createElement('div');
            dayDiv.className = 'weekly-day';
            
            const dayTitle = document.createElement('h4');
            dayTitle.textContent = formatDateReadable(checkDate);
            
            const dayProgress = calculateDayProgress(dateStr);
            const dayInfo = document.createElement('p');
            dayInfo.innerHTML = `
                Progress: <strong>${dayProgress}%</strong> 
                (${dayData.tasks.filter(t => t.completed).length}/${dayData.tasks.length} tasks completed)
                ${dayData.notes ? '<br>📝 Notes: ' + dayData.notes.substring(0, 100) : ''}
            `;
            
            dayDiv.appendChild(dayTitle);
            dayDiv.appendChild(dayInfo);
            weeklyDetails.appendChild(dayDiv);
        }
    }
    
    document.getElementById('weeklyTasksCompleted').textContent = completedTasks;
    
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    document.getElementById('weeklyCompletionRate').textContent = `${completionRate}%`;
    
    document.getElementById('weeklyStreak').textContent = calculateStreak();
}

// ===================================
// MODAL FUNCTIONS
// ===================================
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.getElementById('modalOverlay').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.getElementById('modalOverlay').classList.remove('active');
}

// ===================================
// EVENT LISTENERS
// ===================================
function setupEventListeners() {
    // Calendar navigation
    document.getElementById('prevMonthBtn').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    document.getElementById('nextMonthBtn').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    document.getElementById('todayBtnCal').addEventListener('click', () => {
        currentDate = new Date();
        renderCalendar();
    });
    
    document.getElementById('todayBtn').addEventListener('click', () => {
        openDailyPanel(new Date());
    });
    
    // Setup routine
    document.getElementById('setupRoutineBtn').addEventListener('click', openRoutineSetup);
    document.getElementById('closeRoutineModal').addEventListener('click', () => closeModal('routineSetupModal'));
    document.getElementById('addRoutineTaskBtn').addEventListener('click', addRoutineTask);
    document.getElementById('saveRoutineBtn').addEventListener('click', saveRoutine);
    
    // Enter key for adding routine tasks
    document.getElementById('newRoutineTaskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addRoutineTask();
    });
    
    // Daily panel
    document.getElementById('closeDailyPanel').addEventListener('click', () => {
        closeModal('dailyPanelModal');
        renderCalendar();
    });
    
    document.getElementById('starDayBtn').addEventListener('click', () => {
        const dateStr = formatDate(selectedDate);
        dailyData[dateStr].important = !dailyData[dateStr].important;
        
        const starBtn = document.getElementById('starDayBtn');
        if (dailyData[dateStr].important) {
            starBtn.classList.add('starred');
        } else {
            starBtn.classList.remove('starred');
        }
        
        saveToLocalStorage();
        renderCalendar();
    });
    
    document.getElementById('addCustomTaskBtn').addEventListener('click', () => {
        const input = document.getElementById('customTaskInput');
        const taskText = input.value.trim();
        
        if (taskText === '') {
            alert('Please enter a task!');
            return;
        }
        
        const dateStr = formatDate(selectedDate);
        dailyData[dateStr].tasks.push({
            text: taskText,
            completed: false,
            type: 'custom'
        });
        
        input.value = '';
        saveToLocalStorage();
        renderDailyTasks(dateStr);
        updateDailyProgress(dateStr);
    });
    
    // Enter key for adding custom tasks
    document.getElementById('customTaskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('addCustomTaskBtn').click();
        }
    });
    
    document.getElementById('saveNotesBtn').addEventListener('click', () => {
        const dateStr = formatDate(selectedDate);
        const notes = document.getElementById('dailyNotesTextarea').value;
        dailyData[dateStr].notes = notes;
        saveToLocalStorage();
        alert('✅ Notes saved successfully!');
    });
    
    // Weekly summary
    document.getElementById('viewWeeklySummaryBtn').addEventListener('click', openWeeklySummary);
    document.getElementById('closeWeeklySummary').addEventListener('click', () => closeModal('weeklySummaryModal'));
    
    // Modal overlay click
    document.getElementById('modalOverlay').addEventListener('click', () => {
        closeModal('routineSetupModal');
        closeModal('dailyPanelModal');
        closeModal('weeklySummaryModal');
    });
}

// ===================================
// CONSOLE LOG
// ===================================
console.log('🚀 Daily Tracker Initialized!');
console.log('📊 All data is stored locally in your browser.');
console.log('💡 Tip: Set up your daily routine first for the best experience!');