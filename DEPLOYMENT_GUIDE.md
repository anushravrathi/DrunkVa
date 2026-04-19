# 🚀 The Ultimate Guide to Shipping DrunkVa

Congratulations on building your first app! Shipping an app to the public stores involves a few very specific steps. Because DrunkVa is built with Expo, the process is heavily automated, but you still need to set up your developer accounts.

Follow this guide step-by-step to get DrunkVa onto iOS and Android devices worldwide.

---

## Part 1: Setting up Developer Accounts 🛠️

Before you can publish anything, Apple and Google need to know who you are.

### 1. Apple Developer Account (For iOS/App Store)
* **Cost:** $99/year.
* **Steps:**
  1. Go to [developer.apple.com](https://developer.apple.com/) and click **Account**.
  2. Sign in with your Apple ID.
  3. Follow the prompts to **Enroll in the Apple Developer Program**.
  4. It may take 1-2 days for Apple to verify your identity and activate your account.

### 2. Google Play Console Account (For Android/Play Store)
* **Cost:** $25 (one-time fee).
* **Steps:**
  1. Go to the [Google Play Console](https://play.google.com/console).
  2. Sign in with your Google account.
  3. Pay the $25 registration fee and verify your identity.

---

## Part 2: Preparing Your App 📦

Your app is completely local, meaning you have **no backend database** to worry about. This is a huge advantage for passing App Store reviews.

### 1. Set Your App Identity
Open the `app.json` file in your code editor. This file controls what your app looks like on the phone's home screen.

Must-check fields:
* `"name": "Drunkva"` — This is the exact name that appears under the icon.
* `"bundleIdentifier": "com.yourname.drunkva"` — Change "yourname" to your actual name or company. *This cannot be changed later!*
* `"package": "com.yourname.drunkva"` — Same as above, for Android.

### 2. Prepare Icons and Splash Screens
Make sure the images you want are in your `assets` folder:
* `assets/icon.png`: Your app icon (must be exactly 1024x1024 pixels, no transparency).
* `assets/splash.png`: What shows while the app loads.

---

## Part 3: Building the App using EAS 🏗️

Expo Application Services (EAS) is Expo's cloud-building service. It takes your Javascript code and compiles it into native iOS and Android binaries.

### 1. Link Your App to Expo
Open your terminal in the DrunkVa folder and run:
```bash
npx eas login
npx eas build:configure
```
*(Log in with your free Expo account when prompted. It will create an `eas.json` file.)*

### 2. Build the Android App (.aab)
```bash
npx eas build --platform android
```
* When it asks if you want to generate a new Android Keystore, say **Yes**. This is your unique digital signature.
* When the build finishes (takes ~15 mins), EAS will give you a link to download your `.aab` file. **Download this file to your computer.**

### 3. Build the iOS App (.ipa)
```bash
npx eas build --platform ios
```
* EAS will ask you to log into your Apple ID. This allows Expo to automatically create all the annoying Apple certificates for you. Let it manage everything.
* When finished, EAS will give you a link to an `.ipa` file.

---

## Part 4: Submitting to the App Stores 📤

### Submitting to Android (Google Play)
For your very first Android app, you have to upload the file manually via their website.

1. Go to your [Google Play Console](https://play.google.com/console).
2. Click **Create App**. Fill in the name (DrunkVa) and language.
3. On the dashboard, navigate to **Production** under the "Release" menu.
4. Click **Create new release**.
5. Upload the `.aab` file you downloaded in Part 3.
6. Fill out the store listing (Description, Screenshots, Privacy Policy).
7. Under Data Privacy, answer **NO** to collecting user data (since DrunkVa saves locally).
8. Submit for Google Review! (Usually takes 1-3 days).

### Submitting to iOS (App Store)
You can submit to Apple right from your terminal without opening Xcode!

1. Open your terminal in the DrunkVa folder and run:
   ```bash
   npx eas submit -p ios --latest
   ```
2. It will ask for an **App-Specific Password**.
   * Go to [appleid.apple.com](https://appleid.apple.com), sign in, and go to "Sign-In and Security" -> "App-Specific Passwords" to generate one.
3. The terminal will upload your app to **App Store Connect**.
4. Once it's finished, go to [App Store Connect](https://appstoreconnect.apple.com/) on your browser.
5. You will see your app listed there. Fill out your App Title, Description, Screenshots, and Privacy Policy URL.
6. Under App Privacy, state that you do **not** collect any user data from this app.
7. Click **Submit for Review**. Apple usually takes 24-48 hours.

---

### 🎉 What's Next?
That's it! Once Apple and Google approve the app, you hit "Release" on their dashboards, and DrunkVa will be available for millions of users to download!
