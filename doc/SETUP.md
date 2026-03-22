# Project Setup Guide

## Prerequisites

### Windows
1. Install Node.js (v14 or later)
   - Download from [Node.js website](https://nodejs.org/)
   - Install with default settings
2. Install Git
   - Download from [Git website](https://git-scm.com/)
   - Install with default settings
3. Install Android Studio
   - Download from [Android Studio website](https://developer.android.com/studio)
   - Install Android SDK
   - Set up environment variables:
     ```
     ANDROID_HOME=C:\Users\USERNAME\AppData\Local\Android\Sdk
     Path=%Path%;%ANDROID_HOME%\platform-tools
     ```

### macOS
1. Install Homebrew
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
2. Install Node.js
   ```bash
   brew install node
   ```
3. Install Git
   ```bash
   brew install git
   ```
4. Install Xcode
   - Download from Mac App Store
   - Install Command Line Tools:
     ```bash
     xcode-select --install
     ```
5. Install CocoaPods
   ```bash
   sudo gem install cocoapods
   ```

### Linux (Ubuntu/Debian)
1. Install Node.js
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_14.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
2. Install Git
   ```bash
   sudo apt-get install git
   ```
3. Install Android Studio
   - Download from [Android Studio website](https://developer.android.com/studio)
   - Install Android SDK
   - Set up environment variables in `~/.bashrc`:
     ```bash
     export ANDROID_HOME=$HOME/Android/Sdk
     export PATH=$PATH:$ANDROID_HOME/platform-tools
     ```

## Project Setup

1. Clone the repository
   ```bash
   git clone https://github.com/your-org/storytimeowls.git
   cd storytimeowls
   ```

2. Install dependencies
   ```bash
   yarn install
   ```

3. iOS Setup (macOS only)
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. Environment Configuration
   - Copy `.env.example` to `.env`
   - Update environment variables as needed

## Running the Project

### Development Mode

1. Start Metro bundler
   ```bash
   yarn start
   ```

2. Run on Android
   ```bash
   yarn android
   ```

3. Run on iOS (macOS only)
   ```bash
   yarn ios
   ```

### Production Build

1. Android
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

2. iOS (macOS only)
   ```bash
   cd ios
   xcodebuild -workspace StoryTimeOwls.xcworkspace -scheme StoryTimeOwls -configuration Release
   ```

## Troubleshooting

### Common Issues

1. **Metro Bundler Issues**
   ```bash
   yarn start --reset-cache
   ```

2. **iOS Build Issues**
   ```bash
   cd ios
   pod deintegrate
   pod install
   ```

3. **Android Build Issues**
   ```bash
   cd android
   ./gradlew clean
   ```

### Environment Setup Verification

1. Check Node.js version
   ```bash
   node --version
   ```

2. Check React Native CLI
   ```bash
   npx react-native --version
   ```

3. Check Android SDK
   ```bash
   adb --version
   ```

4. Check iOS setup (macOS only)
   ```bash
   xcodebuild -version
   ```

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Android Studio Documentation](https://developer.android.com/studio)
- [Xcode Documentation](https://developer.apple.com/xcode/)
- [Node.js Documentation](https://nodejs.org/en/docs/) 