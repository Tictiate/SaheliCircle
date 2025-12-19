# SaheliCircle 🤝

A community-driven social platform built with React Native and Firebase, designed to connect mentors and mentees. SaheliCircle fosters meaningful conversations, knowledge sharing, and peer support through an intuitive mobile-first experience.

## Features ✨

- **Social Feed**: Share updates, experiences, and insights with your community
- **Real-time Chat**: Connect directly with mentors and peers through instant messaging
- **Post Creation**: Create rich, engaging posts to share your thoughts and advice
- **User Authentication**: Secure login and registration with Firebase Authentication
- **Mentor Dashboard**: Dedicated interface for mentors to manage their presence and interactions
- **Activity Tracking**: Monitor engagement and community interactions
- **Responsive Design**: Seamless experience across iOS, Android, and web

## Tech Stack 🛠️

- **Frontend**: React Native, Expo, TypeScript
- **Navigation**: Expo Router (file-based routing)
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **AI Integration**: OpenAI API for intelligent features
- **State Management**: React hooks and context
- **Styling**: React Native native components with custom theming

## Getting Started 🚀

### Prerequisites

- Node.js 16+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Xcode) or Android Emulator
- Firebase project with credentials

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd sahelicircle
```

2. Install dependencies

```bash
npm install
```

3. Configure Firebase

Add your Firebase configuration to [config/firebaseConfig.js](config/firebaseConfig.js):

```javascript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

4. Start the development server

```bash
npm start
```

5. Run on your desired platform

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## Project Structure 📁

```
├── app/                    # Main app screens and routing
│   ├── (tabs)/            # Tab-based navigation screens
│   └── *.tsx              # Individual screens (Chat, Feed, etc.)
├── components/            # Reusable UI components
├── services/              # Business logic and API integration
│   ├── authService.ts     # Authentication logic
│   ├── firebaseClient.ts  # Firebase client setup
│   ├── chatService.ts     # Chat functionality
│   ├── postService.ts     # Post management
│   └── ai.ts              # AI features (OpenAI)
├── utils/                 # Utility functions and helpers
├── config/                # Configuration files (Firebase, constants)
├── constants/             # App-wide constants (colors, strings)
└── hooks/                 # Custom React hooks
```

## Available Scripts 📝

```bash
npm start          # Start the Expo development server
npm run ios        # Launch iOS simulator
npm run android    # Launch Android emulator
npm run web        # Start web development server
npm run lint       # Run ESLint
npm run reset-project  # Reset to a clean project state
```

## Firebase Setup 🔥

This app uses Firebase for:
- **Authentication**: User signup, login, and session management
- **Firestore**: Real-time database for posts, messages, and user data
- **Storage**: Storing user profiles and post media
- **Security Rules**: See [firestore.rules](firestore.rules)

## Deployment 🌐

To build and deploy:

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Deploy to Expo
eas submit
```

See [Expo documentation](https://docs.expo.dev/deploy/index/) for more details.

## Contributing 🤝

Contributions are welcome! Please feel free to submit issues or pull requests.

## License 📄

This project is licensed under the MIT License - see the LICENSE file for details.

## Support 💬

For questions or support, please open an issue on the repository or contact the development team.
