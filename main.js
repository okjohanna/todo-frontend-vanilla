const API = 'http://demo2.z-bit.ee';
const token = () => localStorage.getItem('token');

let tasks = [];

let taskList;
let addTask;
let loginView;
let appView;
let usernameInput;
let passwordInput;
let loginBtn;
let loginError;
let logoutBtn;

function showApp() {
    loginView.style.display = 'none';
    appView.style.display = '';
}

function showLogin() {
    loginView.style.display = '';
    appView.style.display = 'none';
}

async function api(path, options = {}) {
    const res = await fetch(API + path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token(),
            ...(options.headers || {})
        }
    });

    if (res.status === 401) {
        localStorage.removeItem('token');
        showLogin();
        throw new Error('Unauthorized');
    }
    if (!res.ok) {
        throw new Error(res.status + ' ' + res.statusText);
    }

    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

async function login() {
    loginError.textContent = '';
    const res = await fetch(API + '/users/get-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: usernameInput.value,
            password: passwordInput.value
        })
    });

    if (!res.ok) {
        loginError.textContent = 'Login failed';
        return;
    }

    const data = await res.json();
    localStorage.setItem('token', data.access_token);
    showApp();
    await loadTasks();
}

async function loadTasks() {
    taskList.innerHTML = '';
    tasks = [];
    const data = await api('/tasks');
    data.forEach(t => {
        renderTask({ id: t.id, name: t.title, completed: t.marked_as_done });
    });
}

function saveTask(task) {
    return api('/tasks/' + task.id, {
        method: 'PUT',
        body: JSON.stringify({ title: task.name, marked_as_done: task.completed })
    });
}

window.addEventListener('load', async () => {
    taskList = document.querySelector('#task-list');
    addTask = document.querySelector('#add-task');
    loginView = document.querySelector('#login-view');
    appView = document.querySelector('#app-view');
    usernameInput = document.querySelector('#username');
    passwordInput = document.querySelector('#password');
    loginBtn = document.querySelector('#login-btn');
    loginError = document.querySelector('#login-error');
    logoutBtn = document.querySelector('#logout-btn');

    loginBtn.addEventListener('click', async () => {
        try {
            await login();
        } catch (err) {
            loginError.textContent = 'Login failed';
            console.error(err);
        }
    });

    addTask.addEventListener('click', async () => {
        try {
            const created = await api('/tasks', {
                method: 'POST',
                body: JSON.stringify({ title: 'New task', desc: '' })
            });
            const task = { id: created.id, name: created.title, completed: created.marked_as_done };
            tasks.push(task);
            taskList.appendChild(createTaskRow(task));
        } catch (err) {
            console.error(err);
        }
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        taskList.innerHTML = '';
        tasks = [];
        showLogin();
    });

    if (token()) {
        showApp();
        try {
            await loadTasks();
        } catch (err) {
            console.error(err);
        }
    } else {
        showLogin();
    }
});

function renderTask(task) {
    tasks.push(task);
    const taskRow = createTaskRow(task);
    taskList.appendChild(taskRow);
}

function createTask() {
    // Taskid luuakse backendis (POST /tasks) add-task handleriga
}

function createTaskRow(task) {
    let taskRow = document.querySelector('[data-template="task-row"]').cloneNode(true);
    taskRow.removeAttribute('data-template');

    const name = taskRow.querySelector("[name='name']");
    name.value = task.name;

    const checkbox = taskRow.querySelector("[name='completed']");
    checkbox.checked = task.completed;

    name.addEventListener('change', async () => {
        task.name = name.value;
        try {
            await saveTask(task);
        } catch (err) {
            console.error(err);
        }
    });

    checkbox.addEventListener('change', async () => {
        task.completed = checkbox.checked;
        try {
            await saveTask(task);
        } catch (err) {
            console.error(err);
        }
    });

    const deleteButton = taskRow.querySelector('.delete-task');
    deleteButton.addEventListener('click', async () => {
        try {
            await api('/tasks/' + task.id, { method: 'DELETE' });
            taskList.removeChild(taskRow);
            tasks.splice(tasks.indexOf(task), 1);
        } catch (err) {
            console.error(err);
        }
    });

    hydrateAntCheckboxes(taskRow);

    return taskRow;
}

function createAntCheckbox() {
    const checkbox = document.querySelector('[data-template="ant-checkbox"]').cloneNode(true);
    checkbox.removeAttribute('data-template');
    hydrateAntCheckboxes(checkbox);
    return checkbox;
}

/**
 * See funktsioon aitab lisada eridisainiga checkboxile vajalikud event listenerid
 * @param {HTMLElement} element Checkboxi wrapper element või konteiner element mis sisaldab mitut checkboxi
 */
function hydrateAntCheckboxes(element) {
    const elements = element.querySelectorAll('.ant-checkbox-wrapper');
    for (let i = 0; i < elements.length; i++) {
        let wrapper = elements[i];

        // Kui element on juba töödeldud siis jäta vahele
        if (wrapper.__hydrated)
            continue;
        wrapper.__hydrated = true;

        const checkbox = wrapper.querySelector('.ant-checkbox');

        // Kontrollime kas checkbox peaks juba olema checked, see on ainult erikujundusega checkboxi jaoks
        const input = wrapper.querySelector('.ant-checkbox-input');
        if (input.checked) {
            checkbox.classList.add('ant-checkbox-checked');
        }
        
        // Kui inputi peale vajutatakse siis uuendatakse checkboxi kujundust
        input.addEventListener('change', () => {
            checkbox.classList.toggle('ant-checkbox-checked');
        });
    }
}
