# Research Paper and Publication Repository

A NoSQL DBMS mini-project (MERN + MongoDB Atlas) where students, researchers and faculty upload, review, search and bookmark research papers.

## Features
- Register and log in (JWT, bcrypt); roles: admin, researcher, student, guest
- Upload, edit, delete and download PDF papers (10 MB limit)
- Search by title, author, keyword and year; filter by category; sort and paginate
- Bookmarks, admin approval, user management view and statistics

## Requirements
Node.js (latest LTS), VS Code, a MongoDB Atlas account.

## 1. MongoDB Atlas setup
1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a **Free** cluster and pick a region near you.
3. Under **Database Access**, add a database user with a password and "Read and write to any database". Letters and numbers only avoids URL encoding problems.
4. Under **Network Access**, choose **Add IP Address > Add Current IP Address**.
5. On the cluster, choose **Connect > Drivers** and copy the connection string.
6. Copy `backend/.env.example` to `backend/.env`. Paste the string into `MONGODB_URI`, replacing `<password>` (and `<user>`) with your database user's details. Set `JWT_SECRET`, `ADMIN_EMAIL` and `SEED_PASSWORD`.

## 2. Run the backend
    cd backend
    npm install
    npm run seed
    npm run dev

You should see `MongoDB Atlas connected: research_repository` and `API running on http://localhost:5000`.

## 3. Run the frontend (second terminal)
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## 4. Test accounts (created by the seed)
| Role | Email | Password |
|---|---|---|
| Admin | your `ADMIN_EMAIL` | your `SEED_PASSWORD` |
| Student | student@example.com | your `SEED_PASSWORD` |

The sample papers are fictional test data (3 approved, 1 pending).

## 5. Test checklist
1. As a guest, search and open a paper.
2. Register, then upload a PDF. It shows as **pending**.
3. Log in as admin and approve it.
4. Log back in as the user: bookmark, download, edit (returns to pending) and delete.

## 6. Verify in Atlas
Open your cluster, choose **Browse Collections** (Data Explorer), then `research_repository`. Check `users`, `researchpapers` and `bookmarks`. Passwords appear hashed. Open the **Indexes** tab to see the indexes.

## 7. NoSQL concepts used
| Concept | Where |
|---|---|
| Documents | All three models |
| Embedded arrays | `authors`, `keywords` |
| References and populate | `uploadedBy`, `userId`, `paperId` |
| CRUD | `controllers/` |
| Aggregation (`$facet`, `$group`, `$unwind`) | `adminController.stats` |
| Indexes (compound, multikey, unique, sparse) | `models/` |
| Filtering, sorting, pagination | `paperController.list` |

Partial, case-insensitive text search uses regular expressions, which make limited use of indexes. Exact filters (status, category, year) benefit most.

## 8. API (test in Postman)
Base URL `http://localhost:5000/api`. For protected routes, choose Authorization > Bearer Token and paste the token from login.

| Method | Route | Access |
|---|---|---|
| POST | /auth/register, /auth/login | Public |
| GET | /auth/me | User |
| GET | /papers?q=&title=&author=&keyword=&year=&category=&sort=&page= | Public |
| GET | /papers/:id, /papers/:id/pdf | Public if approved |
| GET | /papers/mine | User |
| POST, PUT, DELETE | /papers, /papers/:id | User (own) or admin |
| GET | /bookmarks | User |
| POST, DELETE | /bookmarks/:paperId | User |
| GET | /admin/users, /admin/papers, /admin/stats | Admin |
| PATCH | /admin/papers/:id/status | Admin |

For upload, use Body > form-data: title, abstract, authors, publicationYear, journal, doi, keywords, category, and `pdf` (type File).

## 9. Common errors
| Error | Fix |
|---|---|
| `bad auth` | Check the database user's password in `.env` (not your Atlas login). |
| Cannot connect / IP not allowed | Add your current IP under Network Access. |
| `querySrv ECONNREFUSED` | Your DNS is blocking the lookup. Try another network (e.g. mobile hotspot) or set DNS to 8.8.8.8. |
| `Set MONGODB_URI and JWT_SECRET` | The file must be `backend/.env`. |
| `Cannot reach the server` | Start the backend first. |
| Port 5173 or 5000 in use | Close the other program or terminal using it. |
| PowerShell blocks npm | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |

## Limitation
PDFs are stored in `backend/uploads` on your computer; Atlas stores only the file name. To show the project on another computer, copy that folder or run the seed again for samples. GridFS or cloud storage would remove this limit.
