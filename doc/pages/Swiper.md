# Swiper Component Documentation

## Overview
The Swiper component provides a smooth, interactive interface for navigating through book content, images, and other media in the StoryTimeOwls application. It implements touch-based navigation with support for various content types and interactive features.

## Features
- Touch-based navigation
- Content pagination
- Interactive elements
- Progress tracking
- Bookmarking
- Audio synchronization
- Gesture controls
- Content preloading

## Component Structure
```javascript
Swiper
├── SwiperContainer
│   ├── PageIndicator
│   ├── ContentContainer
│   │   ├── PageContent
│   │   │   ├── TextContent
│   │   │   ├── ImageContent
│   │   │   └── InteractiveContent
│   │   └── AudioSync
│   └── NavigationControls
│       ├── PreviousButton
│       └── NextButton
├── ProgressBar
└── BookmarkManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| content | Array<Page> | Array of page content to display |
| onPageChange | function | Callback for page changes |
| onProgressUpdate | function | Callback for progress updates |
| onBookmarkAdd | function | Callback for bookmark creation |
| initialPage | number | Initial page to display |
| isAudioEnabled | boolean | Whether audio sync is enabled |

## State Management
```javascript
{
  currentPage: number,
  totalPages: number,
  progress: number,
  bookmarks: Array<Bookmark>,
  isAnimating: boolean,
  audioState: {
    isPlaying: boolean,
    currentTime: number,
    duration: number
  },
  isLoading: boolean,
  error: string | null
}
```

## API Operations

### Fetch Page Content
```javascript
GET /api/books/:bookId/pages
Query Parameters:
{
  page: number,
  limit: number
}
```

### Response
```javascript
{
  pages: Array<{
    id: string,
    content: string,
    type: string,
    audioUrl: string | null,
    interactiveElements: Array<Element>,
    duration: number
  }>,
  total: number,
  hasMore: boolean
}
```

### Update Progress
```javascript
PUT /api/books/:bookId/progress
{
  currentPage: number,
  progress: number,
  timestamp: string
}
```

### Add Bookmark
```javascript
POST /api/books/:bookId/bookmarks
{
  pageId: string,
  note: string,
  timestamp: string
}
```

## Data Flow
```mermaid
graph TD
    A[Swiper] -->|Load| B[Fetch Content]
    A -->|Swipe| C[Update Page]
    A -->|Progress| D[Update Progress]
    A -->|Bookmark| E[Add Bookmark]
    B -->|Success| F[Render Content]
    B -->|Error| G[Show Error]
    C -->|Success| H[Update UI]
    D -->|Success| I[Save Progress]
    E -->|Success| J[Update Bookmarks]
```

## Features in Detail

### Navigation
1. Swipe gestures
2. Page indicators
3. Navigation buttons
4. Progress tracking
5. Page preloading

### Content Display
1. Text rendering
2. Image display
3. Interactive elements
4. Audio synchronization
5. Content formatting

### Interactive Features
1. Touch interactions
2. Gesture controls
3. Bookmarking
4. Note taking
5. Content sharing

### Audio Integration
1. Audio playback
2. Sync with content
3. Playback controls
4. Progress tracking
5. Quality settings

## Error Handling
- Content load errors
- Navigation errors
- Audio sync errors
- Progress save errors
- Bookmark errors

## Performance Considerations
1. Content preloading
2. Image optimization
3. Memory management
4. Animation optimization
5. Audio buffering

## Usage Example
```javascript
import { Swiper } from '../pages/Swiper';

const BookReader = () => {
  const handlePageChange = (page) => {
    // Handle page change
  };

  const handleProgressUpdate = (progress) => {
    // Handle progress update
  };

  return (
    <Swiper
      content={bookContent}
      onPageChange={handlePageChange}
      onProgressUpdate={handleProgressUpdate}
      initialPage={0}
      isAudioEnabled={true}
    />
  );
};
```

## Best Practices
1. Implement proper gesture handling
2. Use proper content preloading
3. Implement proper error handling
4. Use proper loading states
5. Implement proper caching
6. Use proper data validation
7. Implement proper security
8. Handle offline mode

## Testing
1. Unit tests for components
2. Integration tests for navigation
3. E2E tests for swiping
4. Performance testing
5. Security testing

## Dependencies
- React Native
- Gesture handler
- Animation library
- Audio player
- Image loading library
- State management library
- Storage library

## Related Components
- PageContent
- NavigationControls
- ProgressBar
- BookmarkManager
- AudioSync
- InteractiveElement 