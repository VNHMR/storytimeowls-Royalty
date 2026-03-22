# Reading Screen Documentation

## Overview
The Reading screen provides comprehensive book reading and progress tracking features within the StoryTimeOwls application. It enables users to read books, track their progress, take notes, and manage their reading experience with various customization options.

## Features
- Book reading
- Progress tracking
- Reading settings
- Note taking
- Bookmarking
- Text selection
- Reading statistics
- Reading preferences
- Reading mode
- Reading history

## Screen Structure
```javascript
Reading
├── Header
│   ├── Title
│   ├── Progress
│   └── Actions
├── Content
│   ├── Reader
│   ├── Notes
│   └── Bookmarks
├── Actions
│   ├── SettingsButton
│   ├── BookmarkButton
│   └── NoteButton
└── Navigation
    ├── Content
    ├── Notes
    └── Bookmarks
```

## Components

### Header Components
| Component | Description |
|-----------|-------------|
| Title | Book title display |
| Progress | Reading progress |
| Actions | Quick action buttons |

### Content Components
| Component | Description |
|-----------|-------------|
| Reader | Book content reader |
| Notes | Reading notes |
| Bookmarks | Book bookmarks |

### Action Components
| Component | Description |
|-----------|-------------|
| SettingsButton | Reading settings |
| BookmarkButton | Add bookmark |
| NoteButton | Add note |

### Navigation Components
| Component | Description |
|-----------|-------------|
| Content | Book content |
| Notes | Reading notes |
| Bookmarks | Book bookmarks |

## State Management
```javascript
{
  reading: {
    content: {
      current: object,
      progress: number,
      position: number
    },
    notes: {
      items: array,
      current: object
    },
    bookmarks: {
      items: array,
      current: object
    }
  },
  ui: {
    viewMode: string,
    isReading: boolean,
    isEditing: boolean
  },
  settings: {
    display: object,
    reading: object,
    notes: object
  }
}
```

## Data Flow
```mermaid
graph TD
    A[Reading] -->|Load| B[Fetch Content]
    A -->|Load| C[Load Notes]
    A -->|Load| D[Load Bookmarks]
    B -->|Update| E[Update Content]
    C -->|Update| F[Update Notes]
    D -->|Update| G[Update Bookmarks]
```

## Features in Detail

### Reading Experience
1. Content display
2. Progress tracking
3. Page navigation
4. Text selection
5. Reading mode

### Note Taking
1. Add notes
2. Edit notes
3. Delete notes
4. Note organization
5. Note search

### Bookmarking
1. Add bookmarks
2. Edit bookmarks
3. Delete bookmarks
4. Bookmark navigation
5. Bookmark organization

## Usage Example
```javascript
import { Reading } from '../screens/Reading';

// Load content
const loadContent = async () => {
  try {
    const content = await readingService.getContent();
    setContent(content);
  } catch (error) {
    showError(error.message);
  }
};

// Update progress
const updateProgress = async (progress) => {
  try {
    await readingService.updateProgress(progress);
    refreshContent();
  } catch (error) {
    showError(error.message);
  }
};

// Add note
const addNote = async (noteData) => {
  try {
    await readingService.addNote(noteData);
    refreshNotes();
  } catch (error) {
    showError(error.message);
  }
};

// Add bookmark
const addBookmark = async (bookmarkData) => {
  try {
    await readingService.addBookmark(bookmarkData);
    refreshBookmarks();
  } catch (error) {
    showError(error.message);
  }
};
```

## Best Practices
1. Implement proper validation
2. Handle reading data
3. Manage reading state
4. Optimize performance
5. Follow design guidelines
6. Maintain state consistency
7. Handle errors gracefully
8. Implement auto-save

## Testing
1. Unit tests for components
2. Integration tests for features
3. Reading testing
4. Note testing
5. Bookmark testing

## Dependencies
- Reading service
- Note service
- Bookmark service
- UI components
- Navigation library
- Testing library

## Related Screens
- Books
- Notes
- Bookmarks
- History
- Settings 