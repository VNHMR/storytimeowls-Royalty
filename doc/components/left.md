# Left Component Documentation

## Overview
The Left component provides left-side navigation and menu functionality for the StoryTimeOwls application. It handles the drawer navigation and menu interactions on the left side of the screen.

## Features
- Drawer navigation
- Menu items
- User profile section
- Quick actions
- Custom styling
- Active state tracking
- Badge support
- Icon support
- Theme support
- Gesture handling

## Component Structure
```javascript
Left
├── DrawerContainer
│   ├── UserSection
│   ├── MenuItems
│   └── QuickActions
└── NavigationController
    ├── GestureHandler
    └── StateManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| navigation | object | Navigation object |
| user | object | User data |
| menuItems | array | Navigation items |
| onMenuItemPress | function | Menu item press handler |
| isOpen | boolean | Drawer open state |
| onClose | function | Drawer close handler |
| style | object | Custom styles |
| theme | object | Theme configuration |

## State Management
```javascript
{
  isOpen: boolean,
  activeItem: string,
  userData: {
    name: string,
    avatar: string,
    role: string
  },
  menuState: {
    items: array,
    quickActions: array
  },
  gestureState: {
    isDragging: boolean,
    velocity: number
  },
  theme: {
    colors: object,
    spacing: object
  },
  error: string | null
}
```

## Navigation Items Structure
```javascript
{
  id: string,
  title: string,
  icon: string,
  route: string,
  badge: number,
  isActive: boolean,
  children: array
}
```

## Data Flow
```mermaid
graph TD
    A[Left] -->|Open| B[Show Drawer]
    A -->|Close| C[Hide Drawer]
    A -->|Select| D[Handle Selection]
    A -->|Gesture| E[Handle Gesture]
    B -->|Success| F[Update UI]
    C -->|Success| G[Update State]
    D -->|Success| H[Navigate]
    E -->|Success| I[Update Position]
```

## Features in Detail

### Navigation
1. Drawer opening/closing
2. Menu item selection
3. Route navigation
4. State management
5. Gesture handling

### User Interface
1. User profile display
2. Menu items rendering
3. Quick actions
4. Active state
5. Badge display

### User Experience
1. Smooth animations
2. Gesture response
3. Visual feedback
4. Error handling
5. Accessibility

### Performance
1. Render optimization
2. State updates
3. Event handling
4. Memory management
5. Animation performance

## Usage Example
```javascript
import { Left } from '../components/left';

const LeftDrawer = () => {
  const navigation = useNavigation();
  const user = {
    name: 'John Doe',
    avatar: 'avatar.png',
    role: 'Parent'
  };

  const menuItems = [
    {
      id: 'home',
      title: 'Home',
      icon: 'home',
      route: 'Home'
    },
    {
      id: 'library',
      title: 'Library',
      icon: 'book',
      route: 'Library'
    }
  ];

  const handleMenuItemPress = (item) => {
    navigation.navigate(item.route);
  };

  return (
    <Left
      navigation={navigation}
      user={user}
      menuItems={menuItems}
      onMenuItemPress={handleMenuItemPress}
      isOpen={true}
      onClose={() => {}}
    />
  );
};
```

## Best Practices
1. Implement proper navigation
2. Handle gesture states
3. Use proper styling
4. Implement proper cleanup
5. Handle edge cases
6. Use proper performance
7. Implement proper testing
8. Follow accessibility guidelines

## Testing
1. Unit tests for components
2. Integration tests for navigation
3. E2E tests for drawer flow
4. Performance testing
5. Gesture testing

## Dependencies
- React Native
- Navigation library
- Gesture handler
- State management
- Testing library
- Theme provider

## Related Components
- DrawerContainer
- UserSection
- MenuItems
- QuickActions
- NavigationController
- GestureHandler
- StateManager 