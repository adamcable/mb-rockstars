@echo off
rem Rebuild the BB Rockstars Android APK from ..\brass-blitz\index.html
rem Made by Claude, 11 Dec 2026. Needs JDK 21 (Microsoft OpenJDK) and the Android SDK in C:\Users\Adam\Android\sdk.
cd /d "%~dp0"
set "JAVA_HOME=C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot"
set "ANDROID_HOME=C:\Users\Adam\Android\sdk"
copy /y ..\brass-blitz\index.html www\index.html || exit /b 1
rem Uncomment the next two lines after changing anything in assets\ (logo, splash):
rem node make_assets.cjs
rem call npx capacitor-assets generate --android --ios --iconBackgroundColor #38be70 --iconBackgroundColorDark #38be70 --splashBackgroundColor #1b1b1b --splashBackgroundColorDark #1b1b1b
call npx cap sync android || exit /b 1
cd android
call .\gradlew.bat assembleDebug || exit /b 1
cd ..
copy /y android\app\build\outputs\apk\debug\app-debug.apk BB-Rockstars-1.0-debug.apk
echo Built %CD%\BB-Rockstars-1.0-debug.apk
