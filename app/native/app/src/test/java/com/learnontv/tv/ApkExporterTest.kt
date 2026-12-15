package com.learnontv.tv

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ApkExporterTest {

    @Test
    fun displayNameKeepsVersionAndEndsWithApk() {
        assertEquals("LearnOnTV-0.5.19.apk", ApkExporter.downloadDisplayName("0.5.19"))
        assertEquals("LearnOnTV-0.5.19.apk", ApkExporter.downloadDisplayName("  0.5.19 "))
    }

    @Test
    fun displayNameSanitizesCharactersMediaStoreWouldReject() {
        assertEquals("LearnOnTV-0.5.19-beta.apk", ApkExporter.downloadDisplayName("0.5.19 beta"))
        assertEquals("LearnOnTV-1-2.apk", ApkExporter.downloadDisplayName("1/2"))
        assertEquals("LearnOnTV-unknown.apk", ApkExporter.downloadDisplayName("   "))
    }

    @Test
    fun publicDownloadsRequiresAndroid10() {
        // Android 9 及以下写公共目录要 WRITE_EXTERNAL_STORAGE，改用 PackageInstaller 会话
        assertFalse(ApkExporter.supportsPublicDownloads(28))
        assertTrue(ApkExporter.supportsPublicDownloads(29))
        assertTrue(ApkExporter.supportsPublicDownloads(34))
    }
}
