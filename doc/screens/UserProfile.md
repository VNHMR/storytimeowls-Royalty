# User Profile Screen Documentation

## Overview
The User Profile screen displays and manages user information, preferences, and account settings in the StoryTimeOwls application. It provides functionality for viewing and editing user details, managing reading preferences, and accessing account-related features.

## Features
- Profile information display
- Profile editing
- Reading preferences
- Account settings
- Reading history
- Bookmark management
- Subscription management
- Notification preferences
- Privacy settings
- Account security

## Screen Structure
```javascript
UserProfile
├── Header
│   ├── ProfileImage
│   ├── UserName
│   └── EditButton
├── Content
│   ├── PersonalInfo
│   ├── ReadingPreferences
│   └── AccountSettings
├── Actions
│   ├── SaveButton
│   ├── CancelButton
│   └── DeleteAccount
└── Navigation
    ├── History
    ├── Bookmarks
    └── Settings
```

## Components

### Header Components
| Component | Description |
|-----------|-------------|
| ProfileImage | User's profile picture |
| UserName | Display name and username |
| EditButton | Toggle edit mode |

### Content Components
| Component | Description |
|-----------|-------------|
| PersonalInfo | Personal details section |
| ReadingPreferences | Reading settings section |
| AccountSettings | Account configuration section |

### Action Components
| Component | Description |
|-----------|-------------|
| SaveButton | Save profile changes |
| CancelButton | Discard changes |
| DeleteAccount | Account deletion option |

### Navigation Components
| Component | Description |
|-----------|-------------|
| History | Reading history access |
| Bookmarks | Bookmark management |
| Settings | General settings access |

## State Management
```javascript
{
  profile: {
    personalInfo: {
      name: string,
      email: string,
      phone: string,
      location: string
    },
    preferences: {
      readingMode: string,
      notifications: object,
      privacy: object
    },
    account: {
      subscription: object,
      security: object,
      status: string
    }
  },
  ui: {
    isEditing: boolean,
    isSaving: boolean,
    hasChanges: boolean
  },
  validation: {
    errors: object,
    isValid: boolean
  }
}
```

## Data Flow
```mermaid
graph TD
    A[UserProfile] -->|Load| B[Fetch Profile]
    A -->|Load| C[Load Preferences]
    A -->|Load| D[Load Settings]
    B -->|Update| E[Update Profile]
    C -->|Update| F[Update Preferences]
    D -->|Update| G[Update Settings]
```

## Features in Detail

### Profile Management
1. Personal information
2. Profile picture
3. Contact details
4. Location information
5. Bio/About section

### Reading Preferences
1. Reading mode
2. Text size
3. Theme preferences
4. Language settings
5. Content filters

### Account Settings
1. Subscription management
2. Security settings
3. Privacy controls
4. Notification preferences
5. Account deletion

## Usage Example
```javascript
import { UserProfile } from '../screens/UserProfile';

// Load profile
const loadProfile = async () => {
  try {
    const profile = await userService.getProfile();
    setProfile(profile);
  } catch (error) {
    showError(error.message);
  }
};

// Update profile
const updateProfile = async (changes) => {
  try {
    await userService.updateProfile(changes);
    showSuccess('Profile updated');
    refreshProfile();
  } catch (error) {
    showError(error.message);
  }
};

// Update preferences
const updatePreferences = async (preferences) => {
  try {
    await userService.updatePreferences(preferences);
    showSuccess('Preferences updated');
  } catch (error) {
    showError(error.message);
  }
};

// Delete account
const deleteAccount = async () => {
  try {
    await userService.deleteAccount();
    logout();
    navigateToHome();
  } catch (error) {
    showError(error.message);
  }
};
```

## Best Practices
1. Implement proper validation
2. Handle profile updates
3. Manage preferences
4. Secure account operations
5. Optimize performance
6. Follow design guidelines
7. Maintain state consistency
8. Handle errors gracefully

## Testing
1. Unit tests for components
2. Integration tests for features
3. Validation testing
4. Security testing
5. Performance testing

## Dependencies
- User service
- Profile service
- Settings service
- UI components
- Navigation library
- Testing library

## Related Screens
- Settings
- ReadingHistory
- Bookmarks
- Subscription
- Security 