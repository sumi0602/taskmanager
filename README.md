# Task Manager (Yii2 + Bootstrap + Docker)

A simple Task Manager application built with **Yii2 REST API** backend and a **Bootstrap frontend**, containerized with **Docker**.

---

## Project Setup

### 1. Clone Repository
```bash
git clone https://github.com/YourUsername/task-manager.git
cd task-manager

2. Docker Setup

Build and run containers:

docker-compose up -d


Check running containers:

docker ps

3. Database

MySQL container: task-manager-db-1

Database: task_manager

User: root

Password: root

Run migrations:

docker exec -it task-manager-web-1 php /var/www/html/yii migrate

API Endpoints
Method	Endpoint	Description	Body / Params
GET	/tasks	List tasks (with filters, sorting, pagination)	status, priority, keyword, page, perPage, sort, order
GET	/tasks/{id}	Get task by ID	N/A
POST	/tasks	Create task	title (required), priority (required), description, due_date
PUT	/tasks/{id}	Update task	title, priority, status, description, due_date
DELETE	/tasks/{id}	Delete task	N/A
Example: Create Task
curl -X POST http://localhost:8080/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Test Task","priority":"high"}'

Example: List Tasks with Pagination
curl "http://localhost:8080/tasks?page=1&perPage=5&sort=created_at&order=DESC"

Frontend

Open your browser:

http://localhost:8080/


Add, edit, delete tasks

Apply filters and sorting

Pagination is available at the bottom

Assumptions / Notes

Default task status: pending

Title must be at least 5 characters

Priority: low, medium, high

Due date format: YYYY-MM-DD

Frontend

Open your browser:

http://localhost:8080/


Add, edit, delete tasks

Apply filters and sorting

Pagination is available at the bottom

Assumptions / Notes

Default task status: pending

Title must be at least 5 characters

Priority: low, medium, high

Due date format: YYYY-MM-DD

Pagination: default 5 tasks per page

Postman / cURL

(Optional: Import Postman collection postman_collection.json or use cURL commands above.)

Known Issues

Frontend pagination relies on pageCount from API — ensure API returns correct pagination data.

CORS issues may occur if frontend is served separately.

Ensure Docker containers are running before using the app.

Pagination: default 5 tasks per page

Postman / cURL
