# RNVoiceRecorder Component Documentation

## Overview
The RNVoiceRecorder component provides voice recording functionality for the StoryTimeOwls application. It supports recording, playback, and management of voice recordings with a user-friendly interface.

## Features
- Voice recording
- Recording playback
- Pause/Resume
- Duration tracking
- File management
- Permission handling
- Background recording
- Quality control
- Waveform visualization
- Error handling

## Component Structure
```javascript
RNVoiceRecorder
├── RecorderContainer
│   ├── Controls
│   │   ├── RecordButton
│   │   ├── PlayButton
│   │   └── StopButton
│   ├── Waveform
│   └── Timer
└── RecorderController
    ├── PermissionHandler
    └── FileManager
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| onRecordingStart | function | Recording start callback |
| onRecordingStop | function | Recording stop callback |
| onPlaybackStart | function | Playback start callback |
| onPlaybackStop | function | Playback stop callback |
| onError | function | Error callback |
| maxDuration | number | Maximum recording duration |
| quality | string | Recording quality |
| format | string | Audio format |
| style | object | Custom styles |
| children | node | Child components |

## State Management
```javascript
{
  isRecording: boolean,
  isPlaying: boolean,
  isPaused: boolean,
  duration: number,
  currentTime: number,
  recordingState: {
    filePath: string,
    format: string,
    quality: string
  },
  permissionState: {
    hasPermission: boolean,
    isRequesting: boolean
  },
  waveformData: array,
  error: string | null
}
```

## Recording Configuration
```javascript
{
  format: 'm4a',
  quality: 'high',
  sampleRate: 44100,
  channels: 1,
  bitrate: 128000,
  maxDuration: 300,
  outputPath: string
}
```

## Data Flow
```mermaid
graph TD
    A[RNVoiceRecorder] -->|Start| B[Initialize Recording]
    A -->|Stop| C[Stop Recording]
    A -->|Play| D[Start Playback]
    A -->|Pause| E[Pause Recording]
    B -->|Success| F[Update State]
    C -->|Success| G[Save File]
    D -->|Success| H[Update UI]
    E -->|Success| I[Update State]
```

## Features in Detail

### Recording
1. Start/Stop control
2. Pause/Resume
3. Duration tracking
4. Quality control
5. Format selection

### Playback
1. Play/Stop control
2. Progress tracking
3. Waveform display
4. Time display
5. File management

### File Management
1. File saving
2. Format handling
3. Path management
4. Cleanup
5. Error handling

### Performance
1. Memory management
2. Resource handling
3. State updates
4. Event handling
5. File operations

## Usage Example
```javascript
import { RNVoiceRecorder } from '../components/RNVoiceRecorder';

const VoiceRecorder = () => {
  const handleRecordingStart = () => {
    // Handle recording start
  };

  const handleRecordingStop = (filePath) => {
    // Handle recording stop
  };

  const handlePlaybackStart = () => {
    // Handle playback start
  };

  const handlePlaybackStop = () => {
    // Handle playback stop
  };

  return (
    <RNVoiceRecorder
      onRecordingStart={handleRecordingStart}
      onRecordingStop={handleRecordingStop}
      onPlaybackStart={handlePlaybackStart}
      onPlaybackStop={handlePlaybackStop}
      maxDuration={300}
      quality="high"
      format="m4a"
    />
  );
};
```

## Best Practices
1. Handle permissions
2. Manage recording state
3. Handle file operations
4. Implement proper cleanup
5. Handle errors properly
6. Use proper performance
7. Implement proper testing
8. Follow audio guidelines

## Testing
1. Unit tests for components
2. Integration tests for recording
3. E2E tests for recorder flow
4. Performance testing
5. Permission testing

## Dependencies
- React Native
- Voice recorder
- File system
- Permission handler
- Testing library
- Performance monitoring

## Related Components
- RecorderContainer
- Controls
- Waveform
- Timer
- RecorderController
- PermissionHandler
- FileManager 