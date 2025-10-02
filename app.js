document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const taskList = document.getElementById('task-list');
    const eventsList = document.getElementById('events-list');
    const habitsList = document.getElementById('habits-list');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskTitle = document.getElementById('task-title');
    const taskDate = document.getElementById('task-date');
    const taskTime = document.getElementById('task-time');
    const taskProject = document.getElementById('task-project');
    const searchInput = document.getElementById('search-input');
    const notesTextarea = document.getElementById('notes-textarea');

    if (!taskList || !eventsList || !habitsList || !addTaskBtn || !taskTitle || !taskDate || !taskTime || !taskProject || !searchInput || !notesTextarea) {
        console.error('Some DOM elements not found');
        return;
    }

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [
        { title: 'Draft Project Proposal for "Echo"', time: '11:00 AM', project: 'Echo', tag: 'red', completed: false },
        { title: 'Review Q3 Marketing Analytics', time: '11:00 AM', project: 'Marketing', tag: 'orange', completed: false },
        { title: 'Brainstorm "Aurora" Feature Ideas', project: 'Aurora', tag: 'blue', completed: false }
    ];
    let events = JSON.parse(localStorage.getItem('events')) || [
        { title: 'Meditate', progress: '7/10' },
        { title: 'Read', progress: '4/5' }
    ];
    let habits = JSON.parse(localStorage.getItem('habits')) || [
        { title: 'Team Sync', time: '2 PM' },
        { title: 'Client Demo', time: '4 PM' }
    ];
    let notes = localStorage.getItem('notes') || 'Jot down quick thoughts...';

    function saveData() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        localStorage.setItem('events', JSON.stringify(events));
        localStorage.setItem('habits', JSON.stringify(habits));
        localStorage.setItem('notes', notesTextarea.value);
    }

    function renderTasks() {
        taskList.innerHTML = '';
        const today = new Date().toISOString().split('T')[0];
        let filteredTasks = tasks;

        if (currentView === 'today') {
            filteredTasks = tasks.filter(task => !task.date || task.date === today);
        } else if (currentView === 'upcoming') {
            filteredTasks = tasks.filter(task => !task.date || task.date >= today);
        }
        // Other views can be added later

        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            filteredTasks = filteredTasks.filter(task =>
                task.title.toLowerCase().includes(searchTerm) ||
                (task.project && task.project.toLowerCase().includes(searchTerm))
            );
        }

        filteredTasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.innerHTML = `
                <div class="task-tag ${task.tag}"></div>
                <div class="task-content">
                    <div class="task-text">${task.title}</div>
                    ${task.project ? `<div class="task-category">${task.project}</div>` : ''}
                </div>
                ${task.time ? `<div class="task-time">${task.time}</div>` : ''}
                <div class="task-actions">
                    <button class="btn complete-btn" data-index="${index}">${task.completed ? 'Undo' : 'Complete'}</button>
                    <button class="btn delete-btn" data-index="${index}">Delete</button>
                </div>
            `;
            if (task.completed) li.classList.add('completed');
            taskList.appendChild(li);
        });
    }

    function renderEvents() {
        eventsList.innerHTML = '';
        events.forEach((event, index) => {
            const [current, total] = event.progress.split('/').map(Number);
            const percentage = (current / total) * 100;
            const li = document.createElement('li');
            li.className = 'event-item';
            li.innerHTML = `
                <div class="task-text">${event.title}</div>
                <div class="event-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                    <span>${event.progress}</span>
                </div>
            `;
            eventsList.appendChild(li);
        });
    }

    function renderHabits() {
        habitsList.innerHTML = '';
        habits.forEach((habit, index) => {
            const li = document.createElement('li');
            li.className = 'habit-item';
            li.innerHTML = `
                <div class="task-text">${habit.title}</div>
                <div class="task-time">${habit.time}</div>
            `;
            habitsList.appendChild(li);
        });
    }

    function addTask() {
        const title = taskTitle.value.trim();
        const date = taskDate.value;
        const time = taskTime.value;
        const project = taskProject.value;
        if (title) {
            let tag = 'blue';
            if (project === 'Echo') tag = 'red';
            else if (project === 'Marketing') tag = 'orange';
            tasks.push({ title, time, project, tag, completed: false });
            taskTitle.value = '';
            taskDate.value = '';
            taskTime.value = '';
            taskProject.value = '';
            saveData();
            renderTasks();
        }
    }

    let currentView = 'upcoming'; // Default to upcoming as per description

    function updateHeader() {
        const headerTitle = document.querySelector('.main-header h1');
        const headerDate = document.querySelector('.main-header p');
        if (currentView === 'today') {
            headerTitle.textContent = "Today's Focus";
            headerDate.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        } else if (currentView === 'upcoming') {
            headerTitle.textContent = 'Upcoming Tasks';
            headerDate.textContent = 'Next 7 days';
        } else {
            headerTitle.textContent = currentView.charAt(0).toUpperCase() + currentView.slice(1);
            headerDate.textContent = '';
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentView = item.dataset.view;
            updateHeader();
            renderTasks();
            // Other views not fully implemented yet
        });
    });

    addTaskBtn.addEventListener('click', addTask);

    searchInput.addEventListener('input', renderTasks);

    taskList.addEventListener('click', (e) => {
        if (e.target.classList.contains('complete-btn')) {
            const index = e.target.dataset.index;
            tasks[index].completed = !tasks[index].completed;
            saveData();
            renderTasks();
        } else if (e.target.classList.contains('delete-btn')) {
            const index = e.target.dataset.index;
            tasks.splice(index, 1);
            saveData();
            renderTasks();
        }
    });

    // Set initial view
    navItems.forEach(item => {
        if (item.dataset.view === currentView) {
            item.classList.add('active');
        }
    });
    updateHeader();

    notesTextarea.value = notes;
    notesTextarea.addEventListener('input', () => {
        notes = notesTextarea.value;
        saveData();
    });

    renderTasks();
    renderEvents();
    renderHabits();
});