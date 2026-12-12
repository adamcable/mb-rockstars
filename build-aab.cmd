@echo off
rem Build the signed Google Play bundle (.aab) for MB Rockstars from ..\brass-blitz\index.html
rem Made by Claude, 12 Dec 2026. Signs with the upload key in C:\Users\Adam\Documents\mb-rockstars-signing\.
rem Bump versionCode (and versionName) in android\app\build.gradle before each new Play upload.
cd /d "%~dp0"
set "JAVA_HOME=C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot"
set "ANDROID_HOME=C:\Users\Adam\Android\sdk"
copy /y ..\brass-blitz\index.html www\index.html || exit /b 1
call npx cap sync android || exit /b 1
cd android
call .\gradlew.bat bundleRelease || exit /b 1
cd ..
copy /y android\app\build\outputs\bundle\release\app-release.aab MB-Rockstars-release.aab
echo Built %CD%\MB-Rockstars-release.aab
