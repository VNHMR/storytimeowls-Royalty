# API Documentation

## Authentication

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": string,
  "password": string,
  "rememberMe": boolean
}
```

**Response**
```json
{
  "token": string,
  "user": {
    "id": string,
    "name": string,
    "email": string,
    "role": string
  }
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": string,
  "email": string,
  "password": string,
  "familyId": string | null
}
```

### Password Recovery
```http
POST /api/auth/recover
Content-Type: application/json

{
  "email": string
}
```

## Books

### Get Books
```http
GET /api/books
Query Parameters:
{
  "page": number,
  "limit": number,
  "category": string,
  "search": string
}
```

**Response**
```json
{
  "books": Array<{
    "id": string,
    "title": string,
    "author": string,
    "cover": string,
    "category": string,
    "progress": number,
    "audioRecordings": number
  }>,
  "total": number,
  "hasMore": boolean
}
```

### Get Book Details
```http
GET /api/books/:id
```

### Update Book Progress
```http
PUT /api/books/:id/progress
Content-Type: application/json

{
  "currentPage": number,
  "progress": number,
  "timestamp": string
}
```

## Collections

### Get Collections
```http
GET /api/collections
Query Parameters:
{
  "userId": string,
  "page": number,
  "limit": number
}
```

### Create Collection
```http
POST /api/collections
Content-Type: application/json

{
  "name": string,
  "description": string,
  "bookIds": string[],
  "isPublic": boolean
}
```

### Update Collection
```http
PUT /api/collections/:id
Content-Type: application/json

{
  "name": string,
  "description": string,
  "bookIds": string[],
  "isPublic": boolean
}
```

## Audio

### Get Playlists
```http
GET /api/playlists
Query Parameters:
{
  "userId": string,
  "page": number,
  "limit": number
}
```

### Create Playlist
```http
POST /api/playlists
Content-Type: application/json

{
  "name": string,
  "description": string,
  "recordingIds": string[],
  "isPublic": boolean
}
```

### Audio Operations
```http
POST /api/audio/play
Content-Type: application/json

{
  "audioId": string,
  "playlistId": string,
  "position": number
}

POST /api/audio/pause
Content-Type: application/json

{
  "audioId": string,
  "position": number
}
```

## User

### Get User Profile
```http
GET /api/users/:id
```

### Update Profile
```http
PUT /api/users/:id
Content-Type: application/json

{
  "name": string,
  "avatar": string,
  "preferences": object
}
```

### Get Reading Stats
```http
GET /api/users/:id/stats
Query Parameters:
{
  "period": string // daily, weekly, monthly
}
```

## Family

### Get Family Members
```http
GET /api/families/:id/members
```

### Add Family Member
```http
POST /api/families/:id/members
Content-Type: application/json

{
  "email": string,
  "role": string
}
```

### Update Member Role
```http
PUT /api/families/:id/members/:memberId
Content-Type: application/json

{
  "role": string
}
```

## Settings

### Get Settings
```http
GET /api/settings
```

### Update Settings
```http
PUT /api/settings
Content-Type: application/json

{
  "theme": string,
  "language": string,
  "notifications": object
}
```

## Error Responses

All endpoints may return the following error responses:

```json
{
  "error": {
    "code": string,
    "message": string,
    "details": object | null
  }
}
```

Common error codes:
- `AUTH_REQUIRED`: Authentication required
- `INVALID_CREDENTIALS`: Invalid login credentials
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `PERMISSION_DENIED`: Insufficient permissions
- `SERVER_ERROR`: Internal server error

## Authentication

All authenticated endpoints require the following header:
```http
Authorization: Bearer <token>
```

## Rate Limiting

API endpoints are rate-limited:
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

Rate limit headers:
```http
X-RateLimit-Limit: number
X-RateLimit-Remaining: number
X-RateLimit-Reset: timestamp
```

## Pagination

Paginated endpoints support the following query parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

Response includes pagination metadata:
```json
{
  "data": Array<any>,
  "pagination": {
    "total": number,
    "page": number,
    "limit": number,
    "hasMore": boolean
  }
}
```

## WebSocket Events

### Connection
```javascript
ws://api.storytimeowls.com/ws
```

### Events
```javascript
// Book progress update
{
  "type": "BOOK_PROGRESS",
  "data": {
    "bookId": string,
    "progress": number,
    "timestamp": string
  }
}

// Family activity
{
  "type": "FAMILY_ACTIVITY",
  "data": {
    "userId": string,
    "activity": string,
    "timestamp": string
  }
}

// Audio sync
{
  "type": "AUDIO_SYNC",
  "data": {
    "audioId": string,
    "position": number,
    "timestamp": string
  }
}
```

## File Upload

### Upload Book Cover
```http
POST /api/upload/cover
Content-Type: multipart/form-data

{
  "file": File,
  "bookId": string
}
```

### Upload Audio
```http
POST /api/upload/audio
Content-Type: multipart/form-data

{
  "file": File,
  "bookId": string,
  "pageId": string
}
```

## Search

### Search Books
```http
GET /api/search/books
Query Parameters:
{
  "query": string,
  "filters": object,
  "page": number,
  "limit": number
}
```

### Search Users
```http
GET /api/search/users
Query Parameters:
{
  "query": string,
  "page": number,
  "limit": number
}
```

## Analytics

### Track Reading
```http
POST /api/analytics/reading
Content-Type: application/json

{
  "bookId": string,
  "duration": number,
  "pagesRead": number,
  "timestamp": string
}
```

### Track Audio
```http
POST /api/analytics/audio
Content-Type: application/json

{
  "audioId": string,
  "duration": number,
  "timestamp": string
}
``` 