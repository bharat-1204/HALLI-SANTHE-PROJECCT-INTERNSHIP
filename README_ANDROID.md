# Halli-Santhe Digital - Android Project

This is a hyperlocal marketplace application built with Kotlin and Jetpack Compose.

## Features
- **Hyperlocal Marketplace**: Connects local artisans with buyers.
- **Artisan Dashboard**: Add products with name, price, category, and images.
- **Buyer Browsing**: Responsive grid layout with search and category filtering.
- **Firebase Backend**: Real-time data storage in Firestore and image storage in Firebase Storage.
- **AI-Ready**: Designed for smart recommendations and hyperlocal search.

## Tech Stack
- **Language**: Kotlin
- **UI Framework**: Jetpack Compose (Material 3)
- **Architecture**: MVVM (Model-View-ViewModel)
- **Networking**: Firebase SDK
- **Image Loading**: Coil

## Setup Instructions

1. **Prerequisites**:
   - Install [Android Studio Hedgehog](https://developer.android.com/studio) or newer.
   - A Firebase project with Firestore and Storage enabled.

2. **Add configuration**:
   - Download `google-services.json` from your Firebase Console.
   - Place it in the `android/app/` directory.

3. **Open Project**:
   - Open Android Studio.
   - Select "Open an existing project".
   - Navigate to the `android/` directory and select it.

4. **Sync & Run**:
   - Click "Sync Project with Gradle Files".
   - Connect an emulator or physical device.
   - Click the "Run" button.

## Directory Structure
- `app/src/main/java/com/hallisanthe/marketplace/ui/screens`: UI implementation.
- `app/src/main/java/com/hallisanthe/marketplace/data`: Firebase repository and models.
- `app/src/main/java/com/hallisanthe/marketplace/ui/navigation`: Navigation graph.

## Developer Note
The web-based preview in AI Studio is for demonstration and uses the same Firebase backend. Any data added via the web preview will appear in the Android app once connected to the same Firebase project.
