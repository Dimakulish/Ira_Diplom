# FileVault - Web File Manager

FileVault is a Node.js web application for uploading, storing, managing, and sharing files between users.

This project was created as a diploma-style web application and demonstrates practical work with a backend server, SQLite database, user authentication, file uploads, and a browser-based control interface.

## Features

- User registration and login
- Password hashing with bcrypt
- File upload and download
- Personal file list for each user
- File sharing between registered users
- Public share links
- SQLite database storage
- Responsive web interface

## Technologies

- Node.js
- Express.js
- SQLite
- better-sqlite3
- bcryptjs
- express-session
- multer
- HTML
- CSS
- JavaScript

## How To Run

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

Open the application in a browser:

```text
http://localhost:3000
```

## Demo Accounts

The application creates demo users automatically on the first run:

```text
admin / admin123
user1 / user123
```

These accounts are intended only for local testing.

## Project Notes

Uploaded files and the local SQLite database are not included in the repository. They are created automatically when the application runs.
