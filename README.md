# Dynamic Knowledge Base System

A RESTful API for managing topics and resources with version control, user roles, and hierarchical structure.

## What This System Does

This is a knowledge base where you can:
- Create topics (like subjects or concepts)
- Add resources (links, documents) to topics
- Organize topics in a tree structure (parent/child)
- Keep track of all changes with version control
- Control who can read, write, or delete content

## Key Features

### Topics
- Each topic has a name, content, and can have parent/child relationships
- When you update a topic, it creates a new version (old versions are kept)
- You can get a topic tree showing all subtopics
- Find the shortest path between any two topics

### Resources
- Add external links, documents, or files to topics
- Each resource has a URL, description, and type (video, article, PDF, etc.)

### Users & Permissions
- Three user roles: Admin, Editor, Viewer
- Admins can do everything
- Editors can read and write content
- Viewers can only read content

## Technology Stack

- **Node.js** with **TypeScript**
- **NestJS** framework
- **JSON file** database (simple file storage)
- **Jest** for testing

## Project Structure

```
src/
├── domain/           # Business entities and rules
├── application/      # Use cases and business logic
└── infra/           # Controllers, database, external concerns
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd knowledge-base-challenge
```

2. Install dependencies:
```bash
npm install
```

3. Run the application:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Topics
- `GET /topics` - Get all topics
- `POST /topics` - Create a new topic
- `GET /topics/:id` - Get a specific topic
- `PUT /topics/:id` - Update a topic (creates new version)
- `DELETE /topics/:id` - Delete a topic

### Topic Versions
- `GET /topics/:id/versions` - Get all versions of a topic
- `GET /topics/:id/versions/:version` - Get a specific version

### Topic Hierarchy
- `GET /topics/:id/tree` - Get topic tree (all subtopics)
- `GET /topics/:id/path/:targetId` - Find shortest path between topics

### Users
- `GET /users` - Get all users
- `POST /users` - Create a new user
- `GET /users/:id` - Get a specific user
- `PUT /users/:id` - Update a user
- `DELETE /users/:id` - Delete a user

### Resources
- `GET /resources` - Get all resources
- `POST /resources` - Create a new resource
- `GET /resources/topic/:topicId` - Get resources for a topic
- `PUT /resources/:id` - Update a resource
- `DELETE /resources/:id` - Delete a resource

## Example Usage

### Create a Topic
```bash
curl -X POST http://localhost:3000/topics \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Machine Learning",
    "content": "Introduction to ML concepts"
  }'
```

### Create a Child Topic
```bash
curl -X POST http://localhost:3000/topics \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Neural Networks",
    "content": "Deep learning with neural networks",
    "parentTopicId": "topic-id-here"
  }'
```

### Add a Resource
```bash
curl -X POST http://localhost:3000/resources \
  -H "Content-Type: application/json" \
  -d '{
    "topicId": "topic-id-here",
    "url": "https://example.com/ml-course",
    "description": "Great ML course",
    "type": "video"
  }'
```

## Testing

Run all tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:cov
```

Run linting:
```bash
npm run lint
```

## Design Patterns Used

This project demonstrates several advanced programming concepts:

- **Factory Pattern**: Creates different versions of topics
- **Strategy Pattern**: Handles different user permissions
- **Composite Pattern**: Manages hierarchical topic structure
- **Clean Architecture**: Separates business logic from technical details
- **SOLID Principles**: Ensures maintainable and extensible code

## Database

The system uses JSON files for data storage:
- `data/topics.json` - All topics and their versions
- `data/users.json` - User information
- `data/resources.json` - Resource links and documents

## Development Commands

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build the project
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Check code style

## Version Control System

When you update a topic:
1. The old version stays in the database
2. A new version is created with incremented version number
3. You can always access previous versions
4. The latest version is returned by default

## Hierarchical Structure

Topics can have parent-child relationships:
- A topic can have one parent
- A topic can have multiple children
- You can get the full tree structure
- Find the shortest path between any two topics using a custom algorithm
