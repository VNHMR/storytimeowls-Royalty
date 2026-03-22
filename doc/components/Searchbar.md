# Searchbar Component Documentation

## Overview
The Searchbar component provides a customizable search interface for the StoryTimeOwls application. It supports real-time search, suggestions, and filtering capabilities with a modern and intuitive design.

## Features
- Real-time search
- Search suggestions
- Filter options
- Clear button
- Loading state
- Custom styling
- Keyboard handling
- Voice search
- History tracking
- Accessibility

## Component Structure
```javascript
Searchbar
├── SearchContainer
│   ├── Input
│   │   ├── Icon
│   │   └── TextInput
│   ├── ClearButton
│   └── VoiceButton
└── Suggestions
    ├── SuggestionList
    └── HistoryList
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| onSearch | function | Search callback |
| onClear | function | Clear callback |
| onVoiceSearch | function | Voice search callback |
| placeholder | string | Input placeholder |
| value | string | Input value |
| suggestions | array | Search suggestions |
| showHistory | boolean | Show search history |
| style | object | Custom styles |
| inputStyle | object | Input styles |
| children | node | Child components |

## State Management
```javascript
{
  inputValue: string,
  isFocused: boolean,
  showSuggestions: boolean,
  isLoading: boolean,
  suggestions: array,
  history: array,
  searchState: {
    isSearching: boolean,
    lastSearch: string
  },
  voiceState: {
    isListening: boolean,
    transcript: string
  },
  error: string | null
}
```

## Search Configuration
```javascript
{
  debounceTime: 300,
  minLength: 2,
  maxSuggestions: 5,
  maxHistory: 10,
  voiceEnabled: true,
  historyEnabled: true
}
```

## Data Flow
```mermaid
graph TD
    A[Searchbar] -->|Input| B[Handle Input]
    A -->|Search| C[Perform Search]
    A -->|Clear| D[Clear Input]
    A -->|Voice| E[Start Voice]
    B -->|Success| F[Update Value]
    C -->|Success| G[Show Results]
    D -->|Success| H[Reset State]
    E -->|Success| I[Update Text]
```

## Features in Detail

### Search
1. Real-time filtering
2. Suggestion display
3. History tracking
4. Voice input
5. Clear functionality

### User Interface
1. Input field
2. Search icon
3. Clear button
4. Voice button
5. Suggestions list

### Interaction
1. Keyboard handling
2. Focus management
3. Touch feedback
4. Voice recognition
5. History management

### Performance
1. Debounced search
2. Suggestion caching
3. History optimization
4. Memory management
5. State updates

## Usage Example
```javascript
import { Searchbar } from '../components/Searchbar';

const BookSearch = () => {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const handleSearch = (text) => {
    // Perform search
    setValue(text);
  };

  const handleClear = () => {
    setValue('');
    setSuggestions([]);
  };

  const handleVoiceSearch = () => {
    // Start voice search
  };

  return (
    <Searchbar
      value={value}
      onSearch={handleSearch}
      onClear={handleClear}
      onVoiceSearch={handleVoiceSearch}
      placeholder="Search books..."
      suggestions={suggestions}
      showHistory={true}
    />
  );
};
```

## Best Practices
1. Implement proper search
2. Handle keyboard events
3. Manage suggestions
4. Handle voice input
5. Implement proper cleanup
6. Use proper performance
7. Implement proper testing
8. Follow accessibility guidelines

## Testing
1. Unit tests for components
2. Integration tests for search
3. E2E tests for search flow
4. Performance testing
5. Voice testing

## Dependencies
- React Native
- Voice recognition
- State management
- Testing library
- Performance monitoring
- Keyboard handling

## Related Components
- SearchContainer
- Input
- ClearButton
- VoiceButton
- Suggestions
- SuggestionList
- HistoryList 