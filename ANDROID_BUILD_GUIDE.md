# Android APK बनाने की गाइड (Capacitor)

यह प्रोजेक्ट **Capacitor** के साथ Android APK बनाने के लिए तैयार है।

## ज़रूरी स्टेप्स:
1. Capacitor पैकेज इंस्टॉल करें:
   ```bash
   pnpm add @capacitor/core
   pnpm add -D @capacitor/cli @capacitor/android
   ```
2. वेब ऐप को बिल्ड करें:
   ```bash
   pnpm build
   ```
3. Android प्रोजेक्ट जोड़ें और सिंक करें:
   ```bash
   npx cap add android
   npx cap sync android
   ```
4. Android Studio में खोलें और **Build → Build Bundle(s) / APK(s) → Build APK(s)** दबाएँ:
   ```bash
   npx cap open android
   ```
