# Todo App

A full-stack task management application with a React frontend and .NET Core backend.

## Prerequisites

- **.NET Core 3.1 SDK** or later ([Download](https://dotnet.microsoft.com/download))
- **Node.js** 16.x or later ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)

## Quick Start

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Restore NuGet packages and build:
   ```bash
   dotnet restore
   dotnet build
   ```

3. Run the API:
   ```bash
   dotnet run --project TodoApp.Api/TodoApp.Api.csproj
   ```

   The API will be available at:
   - HTTP: `http://localhost:5000`
   - HTTPS: `https://localhost:5001`
   - Swagger UI: `http://localhost:5000` (root path)

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd todo-app-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000`

## Running Tests

### Backend Tests
```bash
cd backend
dotnet test
```

### Frontend Tests
```bash
cd todo-app-frontend
npm test
```

## Project Structure

```
.
├── backend/              # .NET Core API
│   ├── TodoApp.Api/     # API project
│   ├── TodoApp.Data/    # Data layer
│   ├── TodoApp.Domain/  # Domain models
│   └── TodoApp.Tests/   # Unit tests
└── todo-app-frontend/   # React application
    └── src/             # Source code
```

## Database

The application uses SQLite, which is automatically created in `backend/Data/TodoApp.db` on first run. No additional database setup is required.

## API Endpoints

- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/{id}` - Get task by ID
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

Swagger documentation is available at `http://localhost:5000` when the API is running.

## Troubleshooting

- **Port conflicts**: If ports 3000, 5000, or 5001 are in use, change them in the respective configuration files.
- **CORS errors**: Ensure the backend is running before starting the frontend.
- **Database issues**: Delete `backend/Data/TodoApp.db` to reset the database.

