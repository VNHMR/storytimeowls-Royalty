# CommonHeader Component

A global header component that can be used across the StoryTimeOwls application with flexible icon display options.

## Props

| Prop                     | Type        | Default                    | Description                               |
| ------------------------ | ----------- | -------------------------- | ----------------------------------------- |
| `onBack`                 | function    | required                   | Callback function for back button press   |
| `onSearch`               | function    | -                          | Callback function for search button press |
| `onInfo`                 | function    | -                          | Callback function for info button press   |
| `isSearch`               | boolean     | `true`                     | Whether to show the search icon           |
| `isInfo`                 | boolean     | `true`                     | Whether to show the info icon             |
| `title`                  | string      | `Strings.bookShelves.head` | Header title text                         |
| `customRightIcon`        | ImageSource | -                          | Custom icon to display on the right       |
| `onCustomRightIconPress` | function    | -                          | Callback for custom right icon press      |

## Usage Examples

### 1. Bookshelves Header (with search and info)

```jsx
<Header
  onBack={onBack}
  onInfo={handleInfo}
  onSearch={onSearch}
  isSearch={true}
  isInfo={true}
/>
```

### 2. Simple Header (back button only)

```jsx
<Header
  onBack={onBack}
  isSearch={false}
  isInfo={false}
  title="Available Recordings"
/>
```

### 3. Header with Custom Right Icon

```jsx
<Header
  onBack={onBack}
  isSearch={false}
  isInfo={false}
  title={book?.Name}
  customRightIcon={icons.home2}
  onCustomRightIconPress={onHome}
/>
```

### 4. Header with Only Search

```jsx
<Header
  onBack={onBack}
  onSearch={onSearch}
  isSearch={true}
  isInfo={false}
  title="Search Results"
/>
```

### 5. Header with Only Info

```jsx
<Header
  onBack={onBack}
  onInfo={handleInfo}
  isSearch={false}
  isInfo={true}
  title="Book Details"
/>
```

## Migration Guide

### From ListenBookHeader

Replace:

```jsx
<ListenBookHeader onBack={onBack} title="Available Recordings" />
```

With:

```jsx
<Header
  onBack={onBack}
  isSearch={false}
  isInfo={false}
  title="Available Recordings"
/>
```

### From BookDetailsHeader

Replace:

```jsx
<BookDetailsHeader onBack={onBack} onHome={onHome} title={book?.Name} />
```

With:

```jsx
<Header
  onBack={onBack}
  isSearch={false}
  isInfo={false}
  title={book?.Name}
  customRightIcon={icons.home2}
  onCustomRightIconPress={onHome}
/>
```

## Benefits

1. **Consistency**: Single header component across the app
2. **Flexibility**: Configurable icon display
3. **Maintainability**: Centralized styling and logic
4. **Reusability**: Easy to use in different contexts
5. **Type Safety**: Clear prop interface
