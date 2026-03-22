# PlayListScreen Documentation

## Overview
The PlayListScreen manages the audio playlist functionality of the StoryTimeOwls application. It provides features for playing, managing, and organizing audio recordings of book readings.

## Features
- Audio playlist management
- Playback controls
- Recording organization
- Playlist sharing
- Audio quality settings
- Playback history
- Favorite recordings
- Playlist synchronization

## Component Structure
```javascript
PlayListScreen
├── PlaylistHeader
│   ├── PlaylistInfo
│   └── PlaylistActions
├── AudioList
│   ├── AudioItem
│   │   ├── AudioInfo
│   │   ├── PlaybackControls
│   │   └── RecordingActions
│   └── EmptyState
├── PlaybackControls
│   ├── ProgressBar
│   ├── ControlButtons
│   └── AudioSettings
└── PlaylistManager
    ├── CreatePlaylist
    └── PlaylistList
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| navigation | object | Navigation object for routing |
| onPlaylistUpdate | function | Callback for playlist updates |
| onAudioSelect | function | Callback for audio selection |
| user | object | Current user data |

## State Management
```javascript
{
  playlists: Array<Playlist>,
  currentPlaylist: Playlist | null,
  currentAudio: Audio | null,
  isPlaying: boolean,
  playbackProgress: number,
  audioSettings: {
    quality: string,
    speed: number,
    volume: number
  },
  isLoading: boolean,
  error: string | null
}
```

## API Operations

### Fetch Playlists
```javascript
GET /api/playlists
Query Parameters:
{
  userId: string,
  page: number,
  limit: number
}
```

### Response
```javascript
{
  playlists: Array<{
    id: string,
    name: string,
    description: string,
    recordings: number,
    duration: number,
    createdAt: string,
    updatedAt: string
  }>,
  total: number
}
```

### Update Playlist
```javascript
PUT /api/playlists/:id
{
  name: string,
  description: string,
  recordingIds: string[],
  isPublic: boolean
}
```

### Audio Operations
```javascript
POST /api/audio/play
{
  audioId: string,
  playlistId: string,
  position: number
}

POST /api/audio/pause
{
  audioId: string,
  position: number
}
```

## Data Flow
```mermaid
graph TD
    A[PlayListScreen] -->|Load| B[Fetch Playlists]
    A -->|Select| C[Load Playlist]
    A -->|Play| D[Audio Player]
    A -->|Update| E[Playlist Manager]
    B -->|Success| F[Update UI]
    B -->|Error| G[Show Error]
    C -->|Success| H[Load Recordings]
    D -->|Progress| I[Update Progress]
    E -->|Success| J[Refresh Playlists]
```

## Features in Detail

### Playlist Management
1. Create playlists
2. Add/remove recordings
3. Reorder recordings
4. Share playlists
5. Set playlist privacy

### Audio Playback
1. Play/pause control
2. Progress tracking
3. Speed control
4. Volume control
5. Quality settings
6. Background playback

### Recording Management
1. Recording organization
2. Recording metadata
3. Recording quality
4. Recording sharing
5. Recording deletion

## Error Handling
- Network errors
- Playback errors
- Storage errors
- Permission errors
- Sync errors

## Performance Considerations
1. Audio buffering
2. Memory management
3. Background playback
4. Network optimization
5. Storage optimization

## Usage Example
```javascript
import { PlayListScreen } from '../pages/PlayListScreen';

const App = () => {
  const handlePlaylistUpdate = (playlist) => {
    // Handle playlist update
  };

  const handleAudioSelect = (audio) => {
    // Handle audio selection
  };

  return (
    <PlayListScreen
      onPlaylistUpdate={handlePlaylistUpdate}
      onAudioSelect={handleAudioSelect}
      user={currentUser}
    />
  );
};
```

## Best Practices
1. Implement proper audio buffering
2. Use proper error handling
3. Implement proper state management
4. Use proper loading states
5. Implement proper caching
6. Use proper data validation
7. Implement proper security
8. Handle background playback

## Testing
1. Unit tests for components
2. Integration tests for API calls
3. E2E tests for playback
4. Performance testing
5. Security testing

## Dependencies
- React Native
- Navigation library
- Audio player library
- Playlist service
- Audio service
- State management library
- Storage library

## Related Components
- AudioPlayer
- PlaylistManager
- AudioControls
- ProgressBar
- AudioSettings
- PlaylistItem 