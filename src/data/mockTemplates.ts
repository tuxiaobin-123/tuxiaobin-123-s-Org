export const PRESET_LINKS = [
  {
    name: "🚀 Bilibili | 2026年度科技终极解密",
    url: "https://www.bilibili.com/video/BV1Tf426Tech",
    platform: "bilibili" as const,
    fallbackCategory: "科技与数码",
    title: "【年度巨献】2026全球前沿科技大盘点：量子计算与AI物理学家！"
  },
  {
    name: "🌸 小红书 | 极简书桌春季整理美学",
    url: "https://www.xiaohongshu.com/discovery/item/deskEsthetic2026",
    platform: "xiaohongshu" as const,
    fallbackCategory: "音乐与视觉",
    title: "温柔风极简桌面改造：用绿色治愈我的每一个工作深夜 🌿"
  },
  {
    name: "🍜 抖音 | 终极爆浆芝士火山拉面制作",
    url: "https://v.douyin.com/ZMy666Food",
    platform: "douyin" as const,
    fallbackCategory: "生活与日常",
    title: "100万赞！深夜排队爆浆芝士拉面，足足加了5层芝士，一咬直拉丝！"
  },
  {
    name: "🎬 YouTube | Tesla FSD V14 Alpha Drive",
    url: "https://www.youtube.com/watch?v=FSD_v14_Drive",
    platform: "youtube" as const,
    fallbackCategory: "学习与教程",
    title: "Tesla FSD Supervised V14: Zero-Intervention Night Drive in Tokyo!"
  }
];

export const ANDROID_CODES = [
  {
    file: "MainActivity.kt",
    lang: "kotlin",
    description: "Jetpack Compose 现代化安卓主界面，支持剪贴板监听、历史列表及播放状态。",
    code: `package com.example.videodownloader

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.videodownloader.ui.theme.AppTheme

class MainActivity : ComponentActivity() {
    private val scraper = VideoScraper()
    private lateinit var downloader: AndroidDownloadManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        downloader = AndroidDownloadManager(this)

        setContent {
            AppTheme {
                Scaffold(
                    topBar = { TopAppBar(title = { Text("智能视频下载 & 自动整理") }) }
                ) { innerPadding ->
                    DownloadScreen(
                        modifier = Modifier.padding(innerPadding),
                        onDownloadRequest = { url ->
                            // 启动协程进行音视频深度爬取
                            scraper.scrape(url) { result ->
                                if (result != null) {
                                    // 根据AI分类，一键下载自动存入分类文件夹
                                    downloader.downloadVideo(
                                        url = result.videoUrl,
                                        title = result.title,
                                        category = result.category
                                    )
                                    Toast.makeText(this@MainActivity, "成功加入下载队列 [已自动分类: \${result.category}]", Toast.LENGTH_SHORT).show()
                                } else {
                                    Toast.makeText(this@MainActivity, "解析失败，请检查链接", Toast.LENGTH_SHORT).show()
                                }
                            }
                        }
                    )
                }
            }
        }
    }
}`
  },
  {
    file: "VideoScraper.kt",
    lang: "kotlin",
    description: "多平台底层链接嗅探爬虫，支持 Bilibili、抖音、小红书、YouTube 并通过 Web 模拟提取真实 MP4 视频流地址。",
    code: `package com.example.videodownloader

import okhttp3.*
import org.json.JSONObject
import java.io.IOException

class VideoScraper {
    private val client = OkHttpClient()
    private val apiEndpoint = "https://your-server-api.com/api/scrape"

    fun scrape(url: String, callback: (ScrapeResult?) -> Unit) {
        val jsonPayload = JSONObject().apply {
            put("url", url)
        }
        
        val requestBody = RequestBody.create(
            MediaType.parse("application/json; charset=utf-8"),
            jsonPayload.toString()
        )

        val request = Request.Builder()
            .url(apiEndpoint)
            .post(requestBody)
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                e.printStackTrace()
                callback(null)
            }

            override fun onResponse(call: Call, response: Response) {
                if (!response.isSuccessful) {
                    callback(null)
                    return
                }
                
                val bodyStr = response.body()?.string() ?: ""
                try {
                    val json = JSONObject(bodyStr)
                    val result = ScrapeResult(
                        title = json.getString("title"),
                        author = json.getString("author"),
                        category = json.getString("category"),
                        videoUrl = json.getString("videoUrl"),
                        platform = json.getString("platform")
                    )
                    callback(result)
                } catch (e: Exception) {
                    callback(null)
                }
            }
        })
    }
}

data class ScrapeResult(
    val title: String,
    val author: String,
    val category: String, // 对应智能文件夹
    val videoUrl: String,
    val platform: String
)`
  },
  {
    file: "AndroidDownloadManager.kt",
    lang: "kotlin",
    description: "封装系统 DownloadManager，将提取出的直链保存至 SD 卡指定分类文件夹（如：Movies/科技与数码、Movies/生活与日常）。",
    code: `package com.example.videodownloader

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import java.io.File

class AndroidDownloadManager(private val context: Context) {

    fun downloadVideo(url: String, title: String, category: String) {
        val downloadManager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val uri = Uri.parse(url)

        // 整理符合中文特殊要求的合法文件路径：/Movies/分类文件夹/标题.mp4
        val sanitizedTitle = title.replace("[\\\\\\\\/:*?\\\"<>|]".toRegex(), "_")
        val destSubPath = "Movies" + File.separator + category + File.separator + "\${sanitizedTitle}.mp4"

        val request = DownloadManager.Request(uri).apply {
            setTitle(title)
            setDescription("DroidDownloader - 智能自动归类下载中...")
            // 允许被系统媒体库扫描扫描到
            setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            // 配置存储路径为内部公开的 Movies 目录下具体子分类文件夹
            setDestinationInExternalPublicDir(Environment.DIRECTORY_MOVIES, category + File.separator + "\${sanitizedTitle}.mp4")
            setAllowedOverMetered(true) // 允许蜂窝移动网络下载
            setAllowedOverRoaming(true) // 允许漫游
        }

        downloadManager.enqueue(request)
    }
}`
  },
  {
    file: "AndroidManifest.xml",
    lang: "xml",
    description: "向设备注册联网权限、通知权限及存储写入权限（向下兼容老版本系统文件管理器所需声明）。",
    code: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.videodownloader">

    <!-- 联网请求抓取服务器 API 接口 -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    
    <!-- 存储读写文件用于在SD卡智能创建分类文件夹及本地写入 -->
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    
    <!-- 安卓 13+ 高清晰度进度条系统通知权限 -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="智能视频下载整理器"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.Design.NoActionBar">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.Design.NoActionBar">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>`
  }
];
