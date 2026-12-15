package com.learnontv.tv

/**
 * External links and fixed release tag for this repository (Heiyixiake/LearnOnTV-English).
 * The parent-app QR code on the first-run welcome page and the "Manual download" action
 * on the update screen both read their URLs from here.
 */
object AppLinks {
    const val OWNER = "Heiyixiake"
    const val REPO = "LearnOnTV-English"
    const val REPO_URL = "https://github.com/Heiyixiake/LearnOnTV-English"
    const val RELEASES_URL = "$REPO_URL/releases"
    /** Fixed release tag: assets are overwritten on every build so QR codes and direct links stay valid */
    const val FIXED_TAG = "en-build"
    const val TV_APK_URL = "$REPO_URL/releases/download/$FIXED_TAG/LearnOnTV-English-TV.apk"
    const val MOBILE_APK_URL = "$REPO_URL/releases/download/$FIXED_TAG/LearnOnTV-English-Mobile.apk"
    const val PARENT_APK_URL = "$REPO_URL/releases/download/$FIXED_TAG/LearnOnTV-English-Parent.apk"
}
