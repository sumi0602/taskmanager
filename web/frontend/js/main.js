// ===== Setup =====
const apiUrl = 'http://localhost:8080/tasks'; // Yii2 API URL
axios.defaults.headers.common['Authorization'] = 'Bearer my-secret-token';

// ===== State =====
let currentPage = 1;
let perPage = 5;
let currentSort = 'created_at';
let currentOrder = 'DESC';
let currentFilters = {};

// ===== Fetch Tasks =====
async function fetchTasks(filters = {}, page = 1, sort = 'created_at', order = 'DESC') {
    try {
        currentPage = page;
        currentFilters = filters;
        currentSort = sort;
        currentOrder = order;

        const params = { ...filters, page, perPage, sort, order };
        const response = await axios.get(apiUrl, { params });
        const { data, pagination } = response.data;

        renderTasks(data);
        renderPagination(pagination);

    } catch (error) {
        console.error('Error fetching tasks:', error);
        alert('Failed to fetch tasks. Check console.');
    }
}

// ===== Render Tasks =====
function renderTasks(tasks) {
    const tbody = document.querySelector('#taskTable tbody');
    tbody.innerHTML = '';

    tasks.forEach(task => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${task.title}</td>
            <td>${task.status}</td>
            <td>${task.priority}</td>
            <td>${task.due_date || ''}</td>
            <td>
                <button class="btn btn-sm btn-success toggle-status" data-id="${task.id}">
                    Toggle Status
                </button>
                <button class="btn btn-sm btn-danger delete-task" data-id="${task.id}">
                    Delete
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== Render Pagination =====
function renderPagination(pagination) {
    const container = document.getElementById('pagination');
    if (!container) return;

    container.innerHTML = '';
    for (let i = 1; i <= pagination.totalPages; i++) { // <-- use totalPages
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.className = `btn btn-sm ${i === currentPage ? 'btn-primary' : 'btn-secondary'} m-1`;
        btn.addEventListener('click', () => fetchTasks(currentFilters, i, currentSort, currentOrder));
        container.appendChild(btn);
    }
}


// ===== Create Task =====
document.getElementById('taskForm').addEventListener('submit', async e => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const priority = document.getElementById('priority').value;
    const due_date = document.getElementById('due_date').value;

    if (!title || title.length < 5) {
        alert('Title must be at least 5 characters.');
        return;
    }
    if (!priority) {
        alert('Priority cannot be blank.');
        return;
    }

    try {
        await axios.post(apiUrl, { title, description, priority, due_date });
        fetchTasks(currentFilters, currentPage, currentSort, currentOrder);
        e.target.reset();
    } catch (error) {
        handleAxiosError(error);
    }
});

// ===== Delete Task =====
document.querySelector('#taskTable').addEventListener('click', async e => {
    if (e.target.classList.contains('delete-task')) {
        const id = e.target.dataset.id;
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await axios.delete(`${apiUrl}/${id}`);
                fetchTasks(currentFilters, currentPage, currentSort, currentOrder);
            } catch (error) {
                handleAxiosError(error);
            }
        }
    }
});

// ===== Toggle Status =====
document.querySelector('#taskTable').addEventListener('click', async e => {
    if (e.target.classList.contains('toggle-status')) {
        const id = e.target.dataset.id;
        const tr = e.target.closest('tr');
        const currentStatus = tr.querySelector('td:nth-child(2)').textContent;
        const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';

        try {
            await axios.put(`${apiUrl}/${id}`, { status: newStatus });
            fetchTasks(currentFilters, currentPage, currentSort, currentOrder);
        } catch (error) {
            handleAxiosError(error);
        }
    }
});

// ===== Apply Filters & Sorting =====
document.getElementById('applyFilter').addEventListener('click', () => {
    const status = document.getElementById('statusFilter').value;
    const priority = document.getElementById('priorityFilter').value;
    const keyword = document.getElementById('keywordFilter')?.value || '';

    const filters = {};
    if (status) filters.status = status;
    if (priority) filters.priority = priority;
    if (keyword) filters.keyword = keyword;

    fetchTasks(filters);
});

// Optional: Sort select element
document.getElementById('sortSelect')?.addEventListener('change', e => {
    currentSort = e.target.value;
    fetchTasks(currentFilters, currentPage, currentSort, currentOrder);
});

// Optional: Toggle order
document.getElementById('orderSelect')?.addEventListener('change', e => {
    currentOrder = e.target.value;
    fetchTasks(currentFilters, currentPage, currentSort, currentOrder);
});

// ===== Error Handling =====
function handleAxiosError(error) {
    if (error.response && error.response.data) {
        const data = error.response.data;
        if (typeof data === 'object') {
            let messages = [];
            for (const key in data) {
                messages.push(`${key}: ${data[key].join(', ')}`);
            }
            alert('Error:\n' + messages.join('\n'));
        } else {
            alert(JSON.stringify(data));
        }
    } else {
        alert('Error occurred. Check console.');
    }
    console.error(error);
}

// ===== Initial Load =====
fetchTasks();
