# Book Content Screen Documentation

## Overview
The Book Content screen provides the main reading interface for the StoryTimeOwls application. It displays book content, handles reading progress, and provides reading-related features.

## Features
- Content display
- Reading progress
- Page navigation
- Bookmarking
- Text size control
- Theme options
- Reading mode
- Progress tracking
- Notes
- Search

## Screen Structure
```javascript
BookContent
├── Header
│   ├── ProgressBar
│   ├── ChapterInfo
│   └── Settings
├── Content
│   ├── PageContent
│   ├── Navigation
│   └── Controls
├── Footer
│   ├── PageInfo
│   ├── Navigation
│   └── Actions
└── Overlay
    ├── Settings
    ├── Bookmarks
    └── Search
```

## Components

### Header Components
| Component | Description |
|-----------|-------------|
| ProgressBar | Shows reading progress |
| ChapterInfo | Displays current chapter info |
| Settings | Access to reading settings |

### Content Components
| Component | Description |
|-----------|-------------|
| PageContent | Displays book content |
| Navigation | Page/chapter navigation |
| Controls | Reading control options |

### Footer Components
| Component | Description |
|-----------|-------------|
| PageInfo | Shows current page info |
| Navigation | Page navigation controls |
| Actions | Quick action buttons |

### Overlay Components
| Component | Description |
|-----------|-------------|
| Settings | Reading settings panel |
| Bookmarks | Bookmark management |
| Search | Content search panel |

## State Management
```javascript
{
  content: {
    currentPage: number,
    totalPages: number,
    currentChapter: string,
    content: string
  },
  settings: {
    fontSize: number,
    theme: string,
    mode: string
  },
  progress: {
    percentage: number,
    lastRead: string,
    bookmarks: array
  },
  navigation: {
    canGoNext: boolean,
    canGoPrevious: boolean,
    currentLocation: string
  }
}
```

## Data Flow
```mermaid
graph TD
    A[BookContent] -->|Load| B[Fetch Content]
    A -->|Load| C[Load Progress]
    A -->|Load| D[Load Settings]
    B -->|Update| E[Update Content]
    C -->|Update| F[Update Progress]
    D -->|Update| G[Update Settings]
```

## Features in Detail

### Content Display
1. Page rendering
2. Chapter navigation
3. Progress tracking
4. Bookmarking
5. Search functionality

### Reading Settings
1. Text size
2. Theme options
3. Reading mode
4. Navigation options
5. Display preferences

### Progress Tracking
1. Reading progress
2. Bookmark management
3. Last read position
4. Reading statistics
5. Progress sync

## Usage Example
```javascript
import { BookContent } from '../screens/BookContent';

// Navigation to BookContent
navigation.navigate('BookContent', { bookId: 'book123', chapter: 1 });

// Navigate pages
const handleNextPage = async () => {
  try {
    const nextPage = await bookService.getNextPage(currentPage);
    updateContent(nextPage);
    updateProgress();
  } catch (error) {
    showError(error.message);
  }
};

// Update settings
const handleSettings = async (settings) => {
  try {
    await bookService.updateSettings(settings);
    updateDisplay();
  } catch (error) {
    showError(error.message);
  }
};

// Add bookmark
const handleBookmark = async () => {
  try {
    await bookService.addBookmark({
      page: currentPage,
      chapter: currentChapter,
      note: bookmarkNote
    });
    updateBookmarks();
  } catch (error) {
    showError(error.message);
  }
};
```

## Best Practices
1. Implement proper loading states
2. Handle content updates
3. Manage reading progress
4. Handle settings changes
5. Implement bookmarking
6. Optimize performance
7. Follow design guidelines
8. Maintain state consistency

## Testing
1. Unit tests for components
2. Integration tests for features
3. Navigation testing
4. Settings testing
5. Performance testing

## Dependencies
- Book service
- Reading service
- Settings service
- UI components
- Navigation library
- Testing library

## Related Screens
- BookDetail
- Settings
- Bookmarks
- Search
- Notes 