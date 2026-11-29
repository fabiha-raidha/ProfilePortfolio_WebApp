# Personal Portfolio & Blog Platform

A responsive full-stack personal profile, portfolio, and blog web application built with **HTML5, CSS3, Vanilla JavaScript, Node.js (Express), and MySQL**. Originally developed as a Web Application course project demonstrating RESTful API integration and dynamic DOM manipulation, and designed for real-world deployment.

## Features
- **Responsive Profile & Portfolio (`index.html`):** Showcases bio, skills, experience timeline, dynamic project cards, and blog posts fetched live from MySQL.
- **Admin CRUD Dashboard (`manage.html`):** PIN-protected interface to Create, Read, Update, and Delete projects and blog posts without full-page reloads.
- **Custom REST API (`server.js`):** Built with Node.js, Express, and `mysql2` using parameterized SQL queries.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API & DOM Manipulation)
- **Backend:** Node.js, Express.js
- **Database:** MySQL

## Local Setup
1. Clone the repository and run `npm install`.
2. Start MySQL (via XAMPP or MySQL Workbench) and run `schema.sql` to create the database and tables.
3. Copy `.env.example` to `.env` and configure your MySQL credentials and admin PIN.
4. Start the server with `node server.js` and visit `http://localhost:3000`.
