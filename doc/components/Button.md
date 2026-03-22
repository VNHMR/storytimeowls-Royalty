# Button Component Documentation

## Overview
The Button component provides a customizable and interactive button interface for the StoryTimeOwls application. It supports various styles, states, and interactions while maintaining consistent design patterns.

## Features
- Multiple variants
- Custom styling
- Loading state
- Disabled state
- Icon support
- Touch feedback
- Accessibility
- Theme support
- Animation
- Event handling

## Component Structure
```javascript
Button
├── ButtonContainer
│   ├── ButtonContent
│   │   ├── Icon
│   │   └── Text
│   └── LoadingIndicator
└── TouchHandler
    ├── FeedbackManager
    └── StateController
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| onPress | function | Press handler |
| title | string | Button text |
| variant | string | Button style variant |
| size | string | Button size |
| disabled | boolean | Disable button |
| loading | boolean | Show loading state |
| icon | string | Icon name |
| style | object | Custom styles |
| textStyle | object | Text styles |
| children | node | Child components |

## State Management
```javascript
{
  isPressed: boolean,
  isHovered: boolean,
  isFocused: boolean,
  isLoading: boolean,
  isDisabled: boolean,
  buttonState: {
    variant: string,
    size: string
  },
  animationState: {
    scale: number,
    opacity: number
  },
  error: string | null
}
```

## Variants
```javascript
{
  primary: {
    backgroundColor: string,
    textColor: string,
    borderColor: string
  },
  secondary: {
    backgroundColor: string,
    textColor: string,
    borderColor: string
  },
  outline: {
    backgroundColor: string,
    textColor: string,
    borderColor: string
  },
  text: {
    backgroundColor: string,
    textColor: string,
    borderColor: string
  }
}
```

## Data Flow
```mermaid
graph TD
    A[Button] -->|Press| B[Handle Press]
    A -->|Hover| C[Handle Hover]
    A -->|Focus| D[Handle Focus]
    A -->|Loading| E[Show Loading]
    B -->|Success| F[Trigger Callback]
    C -->|Success| G[Update State]
    D -->|Success| H[Update Focus]
    E -->|Success| I[Show Spinner]
```

## Features in Detail

### Interaction
1. Press handling
2. Touch feedback
3. Loading state
4. Disabled state
5. Focus management

### Styling
1. Multiple variants
2. Custom themes
3. Size options
4. Icon support
5. Animation effects

### Accessibility
1. Screen reader support
2. Keyboard navigation
3. Focus indicators
4. ARIA attributes
5. Color contrast

### Performance
1. Render optimization
2. Event handling
3. Animation performance
4. State updates
5. Memory management

## Usage Example
```javascript
import { Button } from '../components/button';

const ActionButton = () => {
  const handlePress = () => {
    // Handle button press
  };

  return (
    <Button
      onPress={handlePress}
      title="Start Reading"
      variant="primary"
      size="large"
      icon="book"
      loading={false}
      disabled={false}
    />
  );
};
```

## Best Practices
1. Use proper variants
2. Handle all states
3. Implement proper feedback
4. Use proper accessibility
5. Handle edge cases
6. Use proper performance
7. Implement proper testing
8. Follow design guidelines

## Testing
1. Unit tests for components
2. Integration tests for interactions
3. E2E tests for button flow
4. Performance testing
5. Accessibility testing

## Dependencies
- React Native
- Touch handler
- Animation library
- Icon library
- Testing library
- Theme provider

## Related Components
- ButtonContainer
- ButtonContent
- LoadingIndicator
- TouchHandler
- FeedbackManager
- StateController 