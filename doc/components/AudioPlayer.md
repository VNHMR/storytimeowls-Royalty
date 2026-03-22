# AudioPlayer Component Documentation

## Overview
The AudioPlayer component provides audio playback functionality for the StoryTimeOwls application. It supports various audio formats, playback controls, and interactive features for a seamless audio experience.

## Features
- Audio playback
- Playback controls
- Progress tracking
- Speed control
- Volume control
- Playlist support
- Background playback
- Audio visualization
- Equalizer
- Cache management

## Component Structure
```javascript
AudioPlayer
├── PlayerContainer
│   ├── Controls
│   │   ├── PlayPause
│   │   ├── Skip
│   │   └── Volume
│   ├── Progress
│   └── Visualization
└── AudioController
    ├── PlaybackManager
    └── CacheManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| source | string | Audio source URL |
| onPlay | function | Play callback |
| onPause | function | Pause callback |
| onEnd | function | End callback |
| onError | function | Error callback |
| autoPlay | boolean | Auto-play enabled |
| loop | boolean | Loop playback |
| speed | number | Playback speed |
| volume | number | Volume level |
| style | object | Custom styles |
| children | node | Child components |

## State Management
```javascript
{
  isPlaying: boolean,
  currentTime: number,
  duration: number,
  progress: number,
  volume: number,
  speed: number,
  isBuffering: boolean,
  error: string | null,
  audioState: {
    source: string,
    format: string,
    quality: string
  },
  playbackState: {
    isLooping: boolean,
    isShuffling: boolean,
    currentTrack: number
  }
}
```

## Audio Configuration
```javascript
{
  format: 'mp3',
  quality: 'high',
  bufferSize: 1024,
  sampleRate: 44100,
  channels: 2,
  bitrate: 320
}
```

## Data Flow
```mermaid
graph TD
    A[AudioPlayer] -->|Load| B[Initialize Audio]
    A -->|Play| C[Start Playback]
    A -->|Pause| D[Pause Playback]
    A -->|Seek| E[Update Position]
    B -->|Success| F[Ready State]
    B -->|Error| G[Show Error]
    C -->|Success| H[Update UI]
    D -->|Success| I[Update State]
    E -->|Success| J[Update Progress]
```

## Features in Detail

### Playback
1. Play/Pause control
2. Skip forward/backward
3. Progress tracking
4. Speed control
5. Volume control

### Audio Management
1. Format support
2. Quality control
3. Buffer management
4. Cache handling
5. Background playback

### User Interface
1. Control buttons
2. Progress bar
3. Time display
4. Volume slider
5. Speed selector

### Performance
1. Memory management
2. Buffer optimization
3. Cache strategy
4. Resource handling
5. State updates

## Usage Example
```javascript
import { AudioPlayer } from '../components/audioPlayer';

const StoryPlayer = () => {
  const handlePlay = () => {
    // Handle play
  };

  const handlePause = () => {
    // Handle pause
  };

  const handleEnd = () => {
    // Handle end
  };

  return (
    <AudioPlayer
      source="https://example.com/story.mp3"
      onPlay={handlePlay}
      onPause={handlePause}
      onEnd={handleEnd}
      autoPlay={false}
      loop={false}
      speed={1.0}
      volume={0.8}
    />
  );
};
```

## Best Practices
1. Handle audio loading
2. Implement proper controls
3. Manage playback state
4. Handle errors properly
5. Implement proper cleanup
6. Use proper performance
7. Implement proper testing
8. Follow audio guidelines

## Testing
1. Unit tests for components
2. Integration tests for playback
3. E2E tests for audio flow
4. Performance testing
5. Error testing

## Dependencies
- React Native
- Audio library
- Cache manager
- State management
- Testing library
- Performance monitoring

## Related Components
- PlayerContainer
- Controls
- Progress
- Visualization
- AudioController
- PlaybackManager
- CacheManager 