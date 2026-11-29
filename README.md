# Personal Profile, Portfolio & Blog Web Application

A full-stack, responsive personal web application built for **Fabiha Raidha Khan** (AI Enthusiast, Cybersecurity Governance, Legal Researcher, and Full-Stack Developer).

---

## 🏗️ Architecture & Technologies

- **Frontend:**
  - **HTML5:** Semantic architecture (`header`, `main`, `section`, `article`, `footer`, `nav`, accessible modal dialogs).
  - **CSS3:** Modern CSS variables, Flexbox, CSS Grid, glassmorphism, responsive breakpoints, smooth animations, glowing accents (`public/css/style.css`).
  - **Vanilla JavaScript:** ES6+ asynchronous `fetch()` API calls, dynamic DOM rendering, real-time table manipulation, filtering, modals, and toast alerts without full-page reloads (`public/js/app.js`, `public/js/manage.js`).
- **Backend:**
  - **Node.js & Express:** RESTful API server (`server.js`) serving static files from `public/` and handling parameterized CRUD endpoints.
  - **Database Driver:** `mysql2/promise` with connection pooling (`db.js`) to prevent SQL injection.
  - **Security:** Configurable `ADMIN_PIN` middleware guarding state-changing routes (`POST`, `PUT`, `DELETE`).
- **Database:**
  - **MySQL (portfolio_db):** Normalized relational schema (`schema.sql`) for `projects` and `blogs`.

---

## 📁 Project Structure

```text
ProfilePage_Assignment/
├── .env                  # Local environment credentials (DB & Admin PIN)
├── .env.example          # Template for environment configuration
├── db.js                 # MySQL connection pool with error handling
├── package.json          # Node dependencies & npm scripts
├── README.md             # Project documentation & execution guide
├── schema.sql            # MySQL Workbench / phpMyAdmin database setup script
├── server.js             # Express REST API & static server
└── public/
    ├── index.html        # Public Profile, Portfolio & Blog page
    ├── manage.html       # Admin CRUD Management Dashboard
    ├── css/
    │   └── style.css     # Clean, modular stylesheet
    └── js/
        ├── app.js        # Frontend script for index.html (GET & DOM render)
        └── manage.js     # Admin script for manage.html (POST, PUT, DELETE)
```

---

## 🚀 Quick Setup & Execution Instructions

### Step 1: Install Dependencies
Open your terminal in this project folder (`d:\ProfilePage_Assignment`) and run:
```bash
npm install
```

### Step 2: Set Up MySQL Database
1. Open **MySQL Workbench**, **phpMyAdmin**, or the **MySQL Command Line Client**.
2. Open and run the provided `schema.sql` script (or copy-paste its contents):
   ```sql
   source schema.sql;
   ```
   *This automatically creates the `portfolio_db` database, generates `projects` and `blogs` tables, and seeds sample records populated from Fabiha's resume.*

### Step 3: Configure Environment Variables
Verify or edit `.env` with your MySQL server credentials:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=portfolio_db
DB_PORT=3306

# Admin PIN for creating/updating/deleting records (default: 1234)
ADMIN_PIN=1234
```

### Step 4: Start the Application
Run:
```bash
npm start
```
Or for auto-reloading during development:
```bash
npm run dev
```

### Step 5: Open in Your Browser
- **Public Profile & Blog:** [http://localhost:3000](http://localhost:3000)
- **Admin CRUD Dashboard:** [http://localhost:3000/manage.html](http://localhost:3000/manage.html)
- **REST API Health Check:** [http://localhost:3000/api/health](http://localhost:3000/api/health)

---

## 📡 REST API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/projects` | Fetch all portfolio projects | No |
| `GET` | `/api/projects/:id` | Fetch single project by ID | No |
| `POST` | `/api/projects` | Create a new project | **Yes (x-admin-pin)** |
| `PUT` | `/api/projects/:id` | Update an existing project | **Yes (x-admin-pin)** |
| `DELETE` | `/api/projects/:id` | Delete a project | **Yes (x-admin-pin)** |
| `GET` | `/api/blogs` | Fetch all blog articles | No |
| `GET` | `/api/blogs/:id` | Fetch single blog article by ID | No |
| `POST` | `/api/blogs` | Publish a new blog article | **Yes (x-admin-pin)** |
| `PUT` | `/api/blogs/:id` | Update an existing article | **Yes (x-admin-pin)** |
| `DELETE` | `/api/blogs/:id` | Delete an article | **Yes (x-admin-pin)** |
| `GET` | `/api/health` | Server and database status check | No |
| `POST` | `/api/admin/verify` | Verify entered Admin PIN | No |
