# TravelBookingApp

A comprehensive React Native travel booking application with Google Flights API integration, featuring flight search, hotel booking, car rentals, and tour packages.

## Features

- ✈️ **Flight Search**: One-way, round-trip, and multi-city flight searches
- 🏨 **Hotel Search**: Search hotels by location, dates, and preferences
- 🚗 **Car Rentals**: Car rental booking functionality
- 🎯 **Package Deals**: Combined flight + hotel packages
- 🗺️ **Tours & Activities**: Local tours and activity booking
- 📅 **Flexible Dates**: Find cheapest travel days
- 🔍 **Advanced Filters**: Filter by price, duration, airline, stops, amenities
- 🗺️ **Map View**: Interactive maps for hotels and attractions
- 📱 **Cross-Platform**: iOS and Android support

## Tech Stack

- **React Native 0.81.4**
- **TypeScript**
- **React Navigation 6**
- **React Native Vector Icons**
- **React Native Maps**
- **React Native Date Picker**
- **React Native Modal**
- **React Native Gesture Handler**
- **React Native Reanimated**
- **Axios** for API calls

## Project Structure

```
src/
├── components/          # Reusable UI components
├── screens/            # Screen components
├── navigation/         # Navigation configuration
├── services/          # API services and data management
├── types/             # TypeScript type definitions
└── utils/             # Utility functions
```

## API Integration

The app is configured to work with Google Flights API and other travel APIs. Update the API configuration in `src/services/api.ts`:

```typescript
const BASE_URL = 'https://your-api-base-url.com';
const apiKey = 'YOUR_GOOGLE_FLIGHTS_API_KEY';
```

## Prerequisites

- Node.js >= 16
- React Native development environment set up
- iOS development: Xcode and CocoaPods
- Android development: Android Studio and Android SDK

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TravelBookingApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup**
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Configure API Keys**
   Update `src/services/api.ts` with your API endpoints and keys:
   ```typescript
   const BASE_URL = 'https://your-api-base-url.com';
   const apiKey = 'YOUR_GOOGLE_FLIGHTS_API_KEY';
   ```

## Running the App

### Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

## Implementation Status

### ✅ Completed Features
- Project setup and navigation structure
- Flight search interface (one-way, round-trip, multi-city)
- Hotel search interface
- Basic screens and navigation
- API service structure with Google Flights integration
- TypeScript configuration
- Package deals display

### 🚧 In Progress / Future Enhancements
- Car rental search implementation
- Advanced filters and sorting
- Interactive map view for hotels and attractions
- Tours & activities detailed implementation
- Flexible dates calendar picker
- Real-time API integration
- User authentication
- Booking confirmation and management
- Payment integration
- Push notifications
- Offline mode support

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
