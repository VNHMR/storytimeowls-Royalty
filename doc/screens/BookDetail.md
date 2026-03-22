# Book Detail Screen Documentation

## Overview
The Book Detail screen displays comprehensive information about a selected book in the StoryTimeOwls application. It provides book information, reading options, and related content.

## Features
- Book information display
- Reading options
- Book preview
- Related books
- Book ratings
- Book reviews
- Purchase options
- Reading progress
- Book sharing
- Bookmarking

## Screen Structure
```javascript
BookDetail
├── Header
│   ├── BookCover
│   ├── BookTitle
│   └── AuthorInfo
├── Content
│   ├── BookDescription
│   ├── BookMetadata
│   └── ReadingOptions
├── Actions
│   ├── ReadButton
│   ├── PurchaseButton
│   └── ShareButton
└── Related
    ├── SimilarBooks
    ├── Reviews
    └── Ratings
```

## Components

### Header Components
| Component | Description |
|-----------|-------------|
| BookCover | Displays book cover image |
| BookTitle | Shows book title and subtitle |
| AuthorInfo | Displays author information |

### Content Components
| Component | Description |
|-----------|-------------|
| BookDescription | Shows book description and details |
| BookMetadata | Displays book metadata (pages, language, etc.) |
| ReadingOptions | Shows available reading options |

### Action Components
| Component | Description |
|-----------|-------------|
| ReadButton | Button to start reading |
| PurchaseButton | Button to purchase book |
| ShareButton | Button to share book |

### Related Components
| Component | Description |
|-----------|-------------|
| SimilarBooks | Shows similar book recommendations |
| Reviews | Displays book reviews |
| Ratings | Shows book ratings and statistics |

## State Management
```javascript
{
  book: {
    id: string,
    title: string,
    author: string,
    description: string,
    metadata: object,
    cover: string
  },
  reading: {
    progress: number,
    options: array,
    status: string
  },
  related: {
    similar: array,
    reviews: array,
    ratings: object
  },
  actions: {
    canRead: boolean,
    canPurchase: boolean,
    isPurchased: boolean
  }
}
```

## Data Flow
```mermaid
graph TD
    A[BookDetail] -->|Load| B[Fetch Book Data]
    A -->|Load| C[Fetch Reading Status]
    A -->|Load| D[Fetch Related Content]
    B -->|Update| E[Update Book State]
    C -->|Update| F[Update Reading State]
    D -->|Update| G[Update Related State]
```

## Features in Detail

### Book Information
1. Book details
2. Author information
3. Book metadata
4. Reading options
5. Purchase options

### Reading Features
1. Reading progress
2. Reading options
3. Book preview
4. Bookmarking
5. Reading history

### Related Content
1. Similar books
2. Book reviews
3. Ratings
4. Recommendations
5. User feedback

## Usage Example
```javascript
import { BookDetail } from '../screens/BookDetail';

// Navigation to BookDetail
navigation.navigate('BookDetail', { bookId: 'book123' });

// Start reading
const handleRead = async () => {
  try {
    const response = await bookService.startReading(bookId);
    if (response.success) {
      navigation.navigate('BookContent', { bookId });
    }
  } catch (error) {
    showError(error.message);
  }
};

// Purchase book
const handlePurchase = async () => {
  try {
    const response = await bookService.purchaseBook(bookId);
    if (response.success) {
      updateBookStatus();
    }
  } catch (error) {
    showError(error.message);
  }
};

// Share book
const handleShare = async () => {
  try {
    await shareService.shareBook(book);
  } catch (error) {
    showError(error.message);
  }
};
```

## Best Practices
1. Implement proper loading states
2. Handle book data updates
3. Manage reading progress
4. Handle purchase flow
5. Implement sharing
6. Show related content
7. Follow design guidelines
8. Maintain state consistency

## Testing
1. Unit tests for components
2. Integration tests for features
3. Reading flow testing
4. Purchase flow testing
5. UI/UX testing

## Dependencies
- Book service
- Reading service
- Purchase service
- Share service
- UI components
- Navigation library
- Testing library

## Related Screens
- BookContent
- BookPreview
- Purchase
- Reviews
- Share 