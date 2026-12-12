# MB Rockstars

Music theory games for Martlesham Brass learners. The game is one HTML file (`www/index.html`,
copied from `..\brass-blitz\index.html` by the build scripts) wrapped with Capacitor 9.

- Android: `build-apk.cmd` (debug APK) and `build-aab.cmd` (signed Google Play bundle; the upload key
  is kept outside this repo).
- iPhone: built by GitHub Actions on macOS (`.github/workflows/ios.yml`). Each push to `main` does an
  unsigned simulator build. Actions > "iOS build" > Run workflow (upload ticked) builds a signed release
  and uploads it to App Store Connect / TestFlight, using the repository secrets listed at the top of the
  workflow. The build number is the run number; the version is MARKETING_VERSION in
  `ios/App/App.xcodeproj/project.pbxproj` (keep it in step with versionName in `android/app/build.gradle`).
- Store listings: `play-listing/` (Google Play) and `appstore-listing/` (Apple). The images are remade with
  the scripts in `play-listing-tools/` (`shots.cjs`, `make_store.cjs`, `appstore_shots.cjs`, `make_appstore.cjs`).

Releasing a new version: copy the new game into `www/index.html` (the Windows build scripts do this), bump the
Android versionCode/versionName and the iOS MARKETING_VERSION, commit and push, then run the iOS workflow.
