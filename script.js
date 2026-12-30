const STATUSES = ['todo', 'in-progress', 'done'];

const PRIORITY_LABELS = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
};

const tasks = [
    {
        id: 1,
        title: 'Design onboarding wireframes',
        priority: 'high',
        status: 'todo',
        dueDate: '2026-12-28',
    },
    {
        id: 2,
        title: 'Set up project documentation',
        priority: 'medium',
        status: 'todo',
        dueDate: '2026-12-30',
    },
    {
        id: 3,
        title: 'Review color contrast tokens',
        priority: 'low',
        status: 'todo',
        dueDate: '2027-01-04',
    },
    {
        id: 4,
        title: 'Build responsive board layout',
        priority: 'high',
        status: 'in-progress',
        dueDate: '2026-12-27',
    },
    {
        id: 5,
        title: 'Draft weekly sprint checklist',
        priority: 'medium',
        status: 'in-progress',
        dueDate: '2026-12-29',
    },
    {
        id: 6,
        title: 'Initialize git repository',
        priority: 'low',
        status: 'done',
        dueDate: '2026-12-26',
    },
];

let nextId = Math.max(0, ...tasks.map((task) => task.id)) + 1;

const addTaskForm = document.querySelector('.add-task-form');
const titleInput = document.querySelector('#task-title');
const prioritySelect = document.querySelector('#task-priority');
const board = document.querySelector('.board');
const columns = Array.from(document.querySelectorAll('.column'));

function formatDueDate(isoDate) {
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `Due ${formatted}`;
}

function createActionButton({ label, ariaLabel, action, taskId, disabled = false, extraClass = '' }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = extraClass ? `task-action-btn ${extraClass}` : 'task-action-btn';
    button.textContent = label;
    button.setAttribute('aria-label', ariaLabel);
    button.title = ariaLabel;
    button.dataset.action = action;
    button.dataset.id = String(taskId);
    button.disabled = disabled;
    return button;
}

function createTaskCard(task) {
    const card = document.createElement('article');
    card.className = 'task-card';
    card.dataset.id = String(task.id);

    const title = document.createElement('h3');
    title.className = 'task-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const priority = PRIORITY_LABELS[task.priority] ? task.priority : 'medium';
    const badge = document.createElement('span');
    badge.className = `priority-badge priority-${priority}`;
    badge.textContent = PRIORITY_LABELS[priority];
    meta.appendChild(badge);

    if (task.dueDate) {
        const dueDate = document.createElement('time');
        dueDate.className = 'due-date';
        dueDate.dateTime = task.dueDate;
        dueDate.textContent = formatDueDate(task.dueDate);
        meta.appendChild(dueDate);
    }

    const statusIndex = STATUSES.indexOf(task.status);
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    actions.appendChild(
        createActionButton({
            label: '←',
            ariaLabel: `Move "${task.title}" left`,
            action: 'move-left',
            taskId: task.id,
            disabled: statusIndex <= 0,
        })
    );
    actions.appendChild(
        createActionButton({
            label: '→',
            ariaLabel: `Move "${task.title}" right`,
            action: 'move-right',
            taskId: task.id,
            disabled: statusIndex === -1 || statusIndex >= STATUSES.length - 1,
        })
    );
    actions.appendChild(
        createActionButton({
            label: 'Delete',
            ariaLabel: `Delete "${task.title}"`,
            action: 'delete',
            taskId: task.id,
            extraClass: 'task-action-delete',
        })
    );

    card.append(title, meta, actions);
    return card;
}

function render() {
    for (const column of columns) {
        const status = column.dataset.status;
        const taskList = column.querySelector('.task-list');
        const countEl = column.querySelector('.task-count');

        if (!taskList) continue;

        const columnTasks = tasks.filter((task) => task.status === status);
        taskList.innerHTML = '';

        for (const task of columnTasks) {
            taskList.appendChild(createTaskCard(task));
        }

        if (countEl) {
            countEl.textContent = `(${columnTasks.length})`;
        }
    }
}

if (addTaskForm && titleInput && prioritySelect) {
    addTaskForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const title = titleInput.value.trim();
        if (!title) {
            titleInput.focus();
            return;
        }

        tasks.push({
            id: nextId++,
            title,
            priority: prioritySelect.value,
            status: 'todo',
        });

        addTaskForm.reset();
        titleInput.focus();
        render();
    });
}

if (board) {
    board.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action][data-id]');
        if (!button || button.disabled) return;

        const taskId = Number(button.dataset.id);
        const taskIndex = tasks.findIndex((task) => task.id === taskId);
        if (taskIndex === -1) return;

        const task = tasks[taskIndex];
        const action = button.dataset.action;

        if (action === 'move-left' || action === 'move-right') {
            const currentIndex = STATUSES.indexOf(task.status);
            const nextIndex = action === 'move-left' ? currentIndex - 1 : currentIndex + 1;

            if (nextIndex >= 0 && nextIndex < STATUSES.length) {
                task.status = STATUSES[nextIndex];
                render();
            }
            return;
        }

        if (action === 'delete') {
            if (!confirm(`Delete "${task.title}"?`)) return;
            tasks.splice(taskIndex, 1);
            render();
        }
    });
}

render();
