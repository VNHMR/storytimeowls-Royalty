# Overview Page Documentation

## Overview
The Overview page provides a comprehensive dashboard of the user's reading activity, progress, and statistics. It serves as a central hub for users to track their reading journey and access key features.

## Features
- Reading statistics
- Progress tracking
- Recent activity
- Reading goals
- Achievement badges
- Reading streaks
- Book recommendations
- Family activity

## Component Structure
```javascript
Overview
├── StatsHeader
│   ├── UserInfo
│   └── ReadingStreak
├── ReadingStats
│   ├── BooksRead
│   ├── TimeSpent
│   └── PagesRead
├── RecentActivity
│   ├── ActivityList
│   └── ActivityDetails
├── GoalsSection
│   ├── GoalProgress
│   └── GoalSettings
└── Recommendations
    ├── BookSuggestions
    └── FamilyActivity
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| navigation | object | Navigation object for routing |
| onGoalUpdate | function | Callback for goal updates |
| onActivitySelect | function | Callback for activity selection |
| user | object | Current user data |

## State Management
```javascript
{
  stats: {
    booksRead: number,
    timeSpent: number,
    pagesRead: number,
    streak: number
  },
  recentActivity: Array<Activity>,
  goals: {
    daily: number,
    weekly: number,
    monthly: number
  },
  achievements: Array<Achievement>,
  recommendations: Array<Book>,
  familyActivity: Array<Activity>,
  isLoading: boolean,
  error: string | null
}
```

## API Operations

### Fetch Overview Data
```javascript
GET /api/overview
Query Parameters:
{
  userId: string,
  period: string // daily, weekly, monthly
}
```

### Response
```javascript
{
  stats: {
    booksRead: number,
    timeSpent: number,
    pagesRead: number,
    streak: number,
    lastRead: string
  },
  recentActivity: Array<{
    id: string,
    type: string,
    bookId: string,
    timestamp: string,
    details: object
  }>,
  goals: {
    daily: number,
    weekly: number,
    monthly: number,
    progress: number
  },
  achievements: Array<{
    id: string,
    name: string,
    description: string,
    progress: number,
    completed: boolean
  }>,
  recommendations: Array<Book>,
  familyActivity: Array<Activity>
}
```

### Update Goals
```javascript
PUT /api/goals
{
  daily: number,
  weekly: number,
  monthly: number
}
```

## Data Flow
```mermaid
graph TD
    A[Overview Page] -->|Load| B[Fetch Overview Data]
    A -->|Update| C[Update Goals]
    A -->|Select| D[Activity Details]
    A -->|View| E[Book Details]
    B -->|Success| F[Update UI]
    B -->|Error| G[Show Error]
    C -->|Success| H[Refresh Stats]
    D -->|Success| I[Show Details]
    E -->|Success| J[Navigate to Book]
```

## Features in Detail

### Reading Statistics
1. Books read count
2. Time spent reading
3. Pages read
4. Reading streak
5. Reading speed

### Activity Tracking
1. Recent readings
2. Book completions
3. Audio recordings
4. Family activities
5. Achievement unlocks

### Goal Management
1. Daily reading goals
2. Weekly targets
3. Monthly objectives
4. Goal progress tracking
5. Goal adjustments

### Recommendations
1. Book suggestions
2. Family recommendations
3. Popular books
4. New releases
5. Personalized picks

## Error Handling
- Network errors
- Data loading errors
- Goal update errors
- Activity sync errors
- Permission errors

## Performance Considerations
1. Data caching
2. Lazy loading
3. Image optimization
4. List virtualization
5. Background updates

## Usage Example
```javascript
import { Overview } from '../pages/Overview';

const App = () => {
  const handleGoalUpdate = (goals) => {
    // Handle goal updates
  };

  const handleActivitySelect = (activity) => {
    // Handle activity selection
  };

  return (
    <Overview
      onGoalUpdate={handleGoalUpdate}
      onActivitySelect={handleActivitySelect}
      user={currentUser}
    />
  );
};
```

## Best Practices
1. Implement proper data caching
2. Use proper error handling
3. Implement proper state management
4. Use proper loading states
5. Implement proper data validation
6. Use proper security measures
7. Handle offline mode
8. Implement proper analytics

## Testing
1. Unit tests for components
2. Integration tests for API calls
3. E2E tests for user flows
4. Performance testing
5. Security testing

## Dependencies
- React Native
- Navigation library
- Stats service
- Goals service
- Activity service
- Recommendation service
- State management library
- Analytics library

## Related Components
- StatsCard
- ActivityList
- GoalProgress
- AchievementBadge
- BookRecommendation
- FamilyActivity 