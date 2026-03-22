# Screen Component Documentation

## Overview
The Screen component provides a base container for all screens in the StoryTimeOwls application. It handles layout, navigation, and common screen functionality while maintaining consistent styling and behavior.

## Features
- Layout management
- Navigation handling
- Status bar control
- Safe area handling
- Loading states
- Error handling
- Theme support
- Gesture handling
- Keyboard handling
- Accessibility

## Component Structure
```javascript
Screen
├── Container
│   ├── Header
│   ├── Content
│   └── Footer
└── ScreenController
    ├── NavigationHandler
    └── StateManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| navigation | object | Navigation object |
| title | string | Screen title |
| showHeader | boolean | Show header |
| showFooter | boolean | Show footer |
| loading | boolean | Loading state |
| error | string | Error message |
| style | object | Custom styles |
| contentStyle | object | Content styles |
| children | node | Child components |

## State Management
```javascript
{
  isFocused: boolean,
  isKeyboardVisible: boolean,
  screenState: {
    title: string,
    showHeader: boolean,
    showFooter: boolean
  },
  navigationState: {
    canGoBack: boolean,
    params: object
  },
  loadingState: {
    isLoading: boolean,
    message: string
  },
  errorState: {
    hasError: boolean,
    message: string
  },
  theme: {
    colors: object,
    spacing: object
  }
}
```

## Screen Configuration
```javascript
{
  headerHeight: 60,
  footerHeight: 50,
  safeAreaInsets: {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0
  },
  statusBarStyle: 'dark-content',
  gestureEnabled: true
}
```

## Data Flow
```mermaid
graph TD
    A[Screen] -->|Mount| B[Initialize Screen]
    A -->|Focus| C[Handle Focus]
    A -->|Blur| D[Handle Blur]
    A -->|Keyboard| E[Handle Keyboard]
    B -->|Success| F[Setup Screen]
    C -->|Success| G[Update State]
    D -->|Success| H[Cleanup]
    E -->|Success| I[Adjust Layout]
```

## Features in Detail

### Layout
1. Safe area handling
2. Status bar control
3. Header management
4. Footer management
5. Content layout

### Navigation
1. Screen transitions
2. Back handling
3. Gesture navigation
4. Params management
5. Route handling

### User Interface
1. Loading states
2. Error states
3. Empty states
4. Theme support
5. Custom styling

### Performance
1. Render optimization
2. Memory management
3. State updates
4. Event handling
5. Resource cleanup

## Usage Example
```javascript
import { Screen } from '../components/Screen';

const BookScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  return (
    <Screen
      navigation={navigation}
      title="Book Details"
      showHeader={true}
      showFooter={true}
      loading={loading}
      error={error}
    >
      <View style={styles.content}>
        <Text>Book Content</Text>
      </View>
    </Screen>
  );
};
```

## Best Practices
1. Handle screen lifecycle
2. Manage navigation state
3. Handle loading states
4. Implement error handling
5. Use proper styling
6. Handle keyboard
7. Implement proper testing
8. Follow accessibility guidelines

## Testing
1. Unit tests for components
2. Integration tests for navigation
3. E2E tests for screen flow
4. Performance testing
5. Layout testing

## Dependencies
- React Native
- Navigation library
- Safe area
- Status bar
- Testing library
- Performance monitoring

## Related Components
- Container
- Header
- Content
- Footer
- ScreenController
- NavigationHandler
- StateManager 