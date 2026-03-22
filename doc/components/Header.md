# Header Component Documentation

## Overview
The Header component provides a consistent navigation header for the StoryTimeOwls application. It includes navigation controls, title display, and action buttons while maintaining a cohesive design across the app.

## Features
- Navigation controls
- Title display
- Action buttons
- Back button
- Menu button
- Search button
- Profile button
- Custom styling
- Theme support
- Accessibility

## Component Structure
```javascript
Header
├── HeaderContainer
│   ├── LeftSection
│   │   ├── BackButton
│   │   └── MenuButton
│   ├── TitleSection
│   │   ├── Title
│   │   └── Subtitle
│   └── RightSection
│       ├── SearchButton
│       └── ProfileButton
└── HeaderController
    ├── NavigationHandler
    └── StateManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| title | string | Header title |
| subtitle | string | Header subtitle |
| showBack | boolean | Show back button |
| showMenu | boolean | Show menu button |
| showSearch | boolean | Show search button |
| showProfile | boolean | Show profile button |
| onBack | function | Back button callback |
| onMenu | function | Menu button callback |
| onSearch | function | Search button callback |
| onProfile | function | Profile button callback |
| style | object | Custom styles |
| children | node | Child components |

## State Management
```javascript
{
  isVisible: boolean,
  isScrolled: boolean,
  headerState: {
    title: string,
    subtitle: string,
    showBack: boolean,
    showMenu: boolean
  },
  navigationState: {
    canGoBack: boolean,
    currentRoute: string
  },
  theme: {
    colors: object,
    spacing: object
  },
  error: string | null
}
```

## Header Configuration
```javascript
{
  height: 60,
  elevation: 4,
  backgroundColor: string,
  textColor: string,
  iconColor: string,
  showShadow: true,
  transparent: false
}
```

## Data Flow
```mermaid
graph TD
    A[Header] -->|Mount| B[Initialize Header]
    A -->|Scroll| C[Handle Scroll]
    A -->|Back| D[Handle Back]
    A -->|Menu| E[Handle Menu]
    B -->|Success| F[Setup Header]
    C -->|Success| G[Update State]
    D -->|Success| H[Navigate Back]
    E -->|Success| I[Toggle Menu]
```

## Features in Detail

### Navigation
1. Back navigation
2. Menu toggle
3. Search access
4. Profile access
5. Route handling

### User Interface
1. Title display
2. Subtitle display
3. Action buttons
4. Custom styling
5. Theme support

### Interaction
1. Button handling
2. Gesture support
3. Scroll behavior
4. State updates
5. Navigation events

### Performance
1. Render optimization
2. State management
3. Event handling
4. Memory management
5. Style updates

## Usage Example
```javascript
import { Header } from '../components/Header';

const BookScreen = ({ navigation }) => {
  const handleBack = () => {
    navigation.goBack();
  };

  const handleMenu = () => {
    navigation.openDrawer();
  };

  const handleSearch = () => {
    // Handle search
  };

  const handleProfile = () => {
    // Handle profile
  };

  return (
    <Header
      title="Book Details"
      subtitle="Chapter 1"
      showBack={true}
      showMenu={true}
      showSearch={true}
      showProfile={true}
      onBack={handleBack}
      onMenu={handleMenu}
      onSearch={handleSearch}
      onProfile={handleProfile}
    />
  );
};
```

## Best Practices
1. Handle navigation
2. Manage header state
3. Implement proper styling
4. Handle edge cases
5. Use proper performance
6. Implement proper testing
7. Follow accessibility guidelines
8. Maintain consistency

## Testing
1. Unit tests for components
2. Integration tests for navigation
3. E2E tests for header flow
4. Performance testing
5. Layout testing

## Dependencies
- React Native
- Navigation library
- Icon library
- State management
- Testing library
- Performance monitoring

## Related Components
- HeaderContainer
- LeftSection
- TitleSection
- RightSection
- HeaderController
- NavigationHandler
- StateManager 