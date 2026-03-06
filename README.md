# BlogAPI — Blog / CMS

A fullstack Blog and Content Management System with a clean Medium-style interface. Authors can write and publish articles, organize them by categories and tags, and readers can search, filter, and comment.

## Tech Stack

**Backend**
- ASP.NET Core 8 Web API
- Entity Framework Core 8 + PostgreSQL
- JWT Authentication + BCrypt
- Slug generation with accent normalization

**Frontend**
- React 18 + Vite
- TailwindCSS v4
- React Router v6 + Axios

## Features

- JWT authentication (register / login)
- **Posts** with title, excerpt, content, cover image, slug, read time estimation
- **Draft / Published** status — save drafts before publishing
- **Categories** — organize posts by topic, filter on homepage
- **Tags** — many-to-many relationship, auto-created on post save
- **Comments** with nested replies (2 levels)
- **Search** — full-text search across title, excerpt, and content
- **Pagination** — server-side pagination for posts list
- **Admin panel** — manage your posts, create/edit with live preview
- Public blog homepage — no login required to read posts

## Getting Started

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
# Create the database
createdb blogdb

# Apply migrations and run (port 5220)
cd BlogAPI
dotnet restore
dotnet ef database update
dotnet run --launch-profile http
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5175
```

The Vite dev server proxies `/api` to `http://localhost:5220` automatically.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new author |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/posts` | No | List published posts (paginated, searchable) |
| GET | `/api/posts/{slug}` | No | Get post by slug |
| GET | `/api/posts/admin/mine` | Yes | Get own posts (all statuses) |
| POST | `/api/posts` | Yes | Create post |
| PUT | `/api/posts/{id}` | Yes | Update post |
| DELETE | `/api/posts/{id}` | Yes | Delete post |
| GET | `/api/categories` | No | List categories with post count |
| POST | `/api/categories` | Yes | Create category |
| DELETE | `/api/categories/{id}` | Yes | Delete category |
| POST | `/api/comments` | Yes | Add comment or reply |
| DELETE | `/api/comments/{id}` | Yes | Delete own comment |

## Query Parameters for GET /api/posts

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | int | Page number (default: 1) |
| `pageSize` | int | Items per page (default: 9) |
| `search` | string | Full-text search in title, excerpt, content |
| `category` | string | Filter by category slug |
| `tag` | string | Filter by tag slug |

## Project Structure

```
BlogAPI/
├── Controllers/
│   ├── AuthController.cs
│   ├── PostsController.cs
│   ├── CategoriesController.cs
│   └── CommentsController.cs
├── DTOs/
│   ├── AuthDtos.cs
│   ├── PostDtos.cs
│   ├── CategoryDtos.cs
│   └── CommentDtos.cs
├── Models/
│   ├── User.cs
│   ├── Post.cs
│   ├── Category.cs
│   ├── Tag.cs
│   ├── PostTag.cs
│   └── Comment.cs
├── Services/
│   ├── AuthService.cs
│   ├── PostService.cs
│   ├── CategoryService.cs
│   ├── CommentService.cs
│   └── SlugService.cs
├── Data/AppDbContext.cs
├── Migrations/
├── Program.cs
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/Navbar.jsx
        └── pages/
            ├── Home.jsx
            ├── PostDetail.jsx
            ├── Admin.jsx
            ├── PostEditor.jsx
            ├── Login.jsx
            └── Register.jsx
```

---

Built by [varocode](https://github.com/varocode)
