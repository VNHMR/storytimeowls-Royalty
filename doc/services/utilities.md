# Utilities Service Documentation

## Overview
The Utilities service provides common utility functions used throughout the StoryTimeOwls application. It includes helper functions for data manipulation, validation, and common operations.

## Features
- Data validation
- String manipulation
- Number formatting
- Date handling
- Array operations
- Object manipulation
- Type checking
- Error handling

## Service Structure
```javascript
Utilities
├── Validation
│   ├── isEmail
│   ├── isPhone
│   └── isPassword
├── Formatting
│   ├── formatDate
│   ├── formatNumber
│   └── formatCurrency
└── Manipulation
    ├── deepClone
    ├── mergeObjects
    └── filterObject
```

## Functions

### Validation Functions
| Function | Parameters | Return | Description |
|----------|------------|--------|-------------|
| isEmail | email: string | boolean | Validates email format |
| isPhone | phone: string | boolean | Validates phone number format |
| isPassword | password: string | boolean | Validates password strength |

### Formatting Functions
| Function | Parameters | Return | Description |
|----------|------------|--------|-------------|
| formatDate | date: Date, format: string | string | Formats date according to specified format |
| formatNumber | number: number, options: object | string | Formats number with specified options |
| formatCurrency | amount: number, currency: string | string | Formats amount as currency |

### Manipulation Functions
| Function | Parameters | Return | Description |
|----------|------------|--------|-------------|
| deepClone | obj: object | object | Creates deep copy of object |
| mergeObjects | ...objects | object | Merges multiple objects |
| filterObject | obj: object, predicate: function | object | Filters object properties |

## Usage Example
```javascript
import { utilities } from '../services/utilities';

// Email validation
const isValidEmail = utilities.isEmail('user@example.com');

// Date formatting
const formattedDate = utilities.formatDate(new Date(), 'YYYY-MM-DD');

// Object manipulation
const clonedObject = utilities.deepClone(originalObject);
```

## Best Practices
1. Use appropriate validation
2. Handle edge cases
3. Implement proper error handling
4. Use type checking
5. Follow naming conventions
6. Document function parameters
7. Test all functions
8. Maintain consistency

## Testing
1. Unit tests for each function
2. Edge case testing
3. Type checking tests
4. Performance testing
5. Integration testing

## Dependencies
- None (Pure JavaScript functions)

## Related Services
- ValidationService
- FormattingService
- DataService 