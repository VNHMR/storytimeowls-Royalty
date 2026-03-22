# DrawerItems Component Documentation

## Overview
The DrawerItems component provides a customizable navigation drawer menu for the StoryTimeOwls application. It handles menu items, user profile section, and quick actions with a modern and intuitive design.

## Features
- Navigation items
- User profile section
- Quick actions
- Custom styling
- Active state tracking
- Badge support
- Icon support
- Theme support
- Gesture handling
- Accessibility

## Component Structure
```javascript
DrawerItems
├── DrawerContainer
│   ├── UserSection
│   │   ├── Avatar
│   │   └── UserInfo
│   ├── MenuItems
│   │   ├── MenuItem
│   │   └── SubMenu
│   └── QuickActions
│       ├── ActionButton
│       └── ActionList
└── DrawerController
    ├── NavigationHandler
    └── StateManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| navigation | object | Navigation object |
| user | object | User data |
| menuItems | array | Navigation items |
| quickActions | array | Quick action items |
| onMenuItemPress | function | Menu item press handler |
| onActionPress | function | Action press handler |
| style | object | Custom styles |
| theme | object | Theme configuration |
| children | node | Child components |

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
    A[DrawerItems] -->|Open| B[Show Drawer]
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
1. Menu item selection
2. Route navigation
3. Sub-menu handling
4. Active state
5. Badge display

### User Interface
1. User profile display
2. Menu items rendering
3. Quick actions
4. Custom styling
5. Theme support

### Interaction
1. Touch handling
2. Gesture support
3. State management
4. Navigation events
5. Action handling

### Performance
1. Render optimization
2. State updates
3. Event handling
4. Memory management
5. Style updates

## Usage Example
```javascript
import { DrawerItems } from '../components/DrawerItems';

const CustomDrawer = ({ navigation }) => {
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

  const quickActions = [
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings'
    },
    {
      id: 'help',
      title: 'Help',
      icon: 'help'
    }
  ];

  const handleMenuItemPress = (item) => {
    navigation.navigate(item.route);
  };

  const handleActionPress = (action) => {
    // Handle action press
  };

  return (
    <DrawerItems
      navigation={navigation}
      user={user}
      menuItems={menuItems}
      quickActions={quickActions}
      onMenuItemPress={handleMenuItemPress}
      onActionPress={handleActionPress}
    />
  );
};
```

## Best Practices
1. Handle navigation
2. Manage drawer state
3. Implement proper styling
4. Handle edge cases
5. Use proper performance
6. Implement proper testing
7. Follow accessibility guidelines
8. Maintain consistency

## Testing
1. Unit tests for components
2. Integration tests for navigation
3. E2E tests for drawer flow
4. Performance testing
5. Gesture testing

## Dependencies
- React Native
- Navigation library
- Icon library
- State management
- Testing library
- Performance monitoring

## Related Components
- DrawerContainer
- UserSection
- MenuItems
- QuickActions
- DrawerController
- NavigationHandler
- StateManager 