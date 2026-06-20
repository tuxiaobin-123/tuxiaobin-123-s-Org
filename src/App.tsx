import React, { useState, useEffect } from 'react';
import { 
  Smartphone, FolderSync, Info, Play, X, Download, Server, CheckCircle, Flame, Sparkles, ExternalLink
} from 'lucide-react';
import AndroidSimulator from './components/AndroidSimulator';
import DeveloperConsole from './components/DeveloperConsole';
import { MediaItem } from './types';

// Pre-populate some completed items so the app is instantly rich with data out-of-the-box
const INITIAL_LIBRARY: MediaItem[] = [
  {
    id: "init_1",
    title: "【何同学】2026年终究还是来了，盘盘我这半辈子的数码桌搭 🖥",
    author: "老师好我叫何同学",
    platform: "bilibili",
    category: "科技与数码",
    description: "精心设计了数月之久的数码产品，带你领略2026前沿桌搭极客美学。",
    tags: ["何同学", "桌搭指南", "科技数码"],
    quality: "1080P 60FPS",
    fileSize: "75.4 MB",
    duration: "12:15",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    posterUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=60",
    originalUrl: "https://www.bilibili.com/video/BV1HeTongXue",
    scrapedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "completed",
    progress: 100,
    speed: ""
  },
  {
    id: "init_2",
    title: "VLOG | 终于去了一趟冰岛，在世界尽头追寻极致绿光极光 🌌",
    author: "猫力Molly",
    platform: "xiaohongshu",
    category: "生活与日常",
    description: "这是一场蓄谋已久的旅行，极光的漫天飞舞让所有的等待都变得值得。",
    tags: ["冰岛旅行", "治愈极光", "小红书VLOG"],
    quality: "1080P",
    fileSize: "42.8 MB",
    duration: "04:32",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    posterUrl: "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=600&auto=format&fit=crop&q=60",
    originalUrl: "https://www.xiaohongshu.com/discovery/item/icelandvlog",
    scrapedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: "completed",
    progress: 100,
    speed: ""
  }
];

export default function App() {
  const [library, setLibrary] = useState<MediaItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activePlayingItem, setActivePlayingItem] = useState<MediaItem | null>(null);

  // Load from LocalStorage or seed initial data
  useEffect(() => {
    const stored = localStorage.getItem("ORGANIZER_MEDIA_LIBRARY");
    if (stored) {
      try {
        setLibrary(JSON.parse(stored));
      } catch (err) {
        setLibrary(INITIAL_LIBRARY);
      }
    } else {
      setLibrary(INITIAL_LIBRARY);
      localStorage.setItem("ORGANIZER_MEDIA_LIBRARY", JSON.stringify(INITIAL_LIBRARY));
    }
  }, []);

  // Safe incremental downloader loop
  useEffect(() => {
    const hasActiveTask = library.some(item => item.status === 'downloading');
    if (!hasActiveTask) return;

    const interval = setInterval(() => {
      setLibrary(prev => {
        let isChanged = false;
        const next = prev.map(item => {
          if (item.status === 'downloading') {
            isChanged = true;
            const step = Math.floor(Math.random() * 12 + 6); // step download percent
            const nextProgress = item.progress + step;
            if (nextProgress >= 100) {
              return {
                ...item,
                progress: 100,
                status: 'completed' as const,
                speed: ''
              };
            } else {
              return {
                ...item,
                progress: nextProgress,
                speed: `${(Math.random() * 15 + 4).toFixed(1)} MB/s`
              };
            }
          }
          return item;
        });

        if (isChanged) {
          localStorage.setItem("ORGANIZER_MEDIA_LIBRARY", JSON.stringify(next));
          return next;
        }
        return prev;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [library]);

  // Handle parsing submitted from phone simulator input
  const handleScrapeAndDownload = async (input: string | { url: string; rawText: string }[]) => {
    const tasks = typeof input === 'string'
      ? [{ url: input, rawText: input }]
      : input;

    if (tasks.length === 0) return;
    setIsAnalyzing(true);

    const promises = tasks.map(async (task, idx) => {
      try {
        const response = await fetch('/api/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: task.url, rawText: task.rawText }),
        });

        const data = await response.json();
        if (data && data.success) {
          const newItem: MediaItem = {
            id: `vid_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
            title: data.title,
            author: data.author,
            platform: data.platform,
            category: data.category,
            description: data.description,
            tags: data.tags,
            quality: data.quality,
            fileSize: data.fileSize,
            duration: data.duration,
            videoUrl: data.videoUrl,
            posterUrl: data.posterUrl,
            originalUrl: data.originalUrl,
            scrapedAt: data.scrapedAt || new Date().toISOString(),
            status: 'downloading',
            progress: 0,
            speed: '0.0 MB/s'
          };
          return newItem;
        }
      } catch (err) {
        console.error("API call error for single link in batch:", err);
      }
      return null;
    });

    try {
      const results = await Promise.all(promises);
      const validItems = results.filter((item): item is MediaItem => item !== null);
      if (validItems.length > 0) {
        setLibrary(prev => {
          const updated = [...validItems, ...prev];
          localStorage.setItem("ORGANIZER_MEDIA_LIBRARY", JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      console.error("Batch processing failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm("确认要从本地微存储中删除这个视频文件吗？")) {
      setLibrary(prev => {
        const filtered = prev.filter(item => item.id !== id);
        localStorage.setItem("ORGANIZER_MEDIA_LIBRARY", JSON.stringify(filtered));
        return filtered;
      });
    }
  };

  const handlePlayVideo = (item: MediaItem) => {
    setActivePlayingItem(item);
  };

  const handleClosePlayer = () => {
    setActivePlayingItem(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pointer-events-auto selection:bg-indigo-500/30 relative overflow-hidden">
      {/* Frosted Glass background glowing spots */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-pink-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Top Navigation Bar with active status */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl text-white shadow-lg border border-white/15">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">Android Video Downloader & Organizer</span>
              <span className="bg-white/10 text-indigo-200 font-mono text-[9px] px-1.5 py-0.5 rounded border border-white/10 font-bold">Companion v2.1</span>
            </h1>
            <p className="text-[11px] text-zinc-400 mt-0.5">跨平台（小红书/抖音/B站/YouTube）智能嗅探、一键自动分类整理大本营</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] text-zinc-300 animate-pulse">服务器就绪 (0.0.0.0:3000)</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8 items-stretch relative z-10">
        
        {/* Left Hand: Android Mobile Scraper Simulator Chassis */}
        <section className="flex flex-col items-center justify-start gap-4">
          <div className="text-center mb-1">
            <span id="simulator-label" className="text-xs font-bold text-indigo-300 tracking-wider uppercase bg-white/5 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
              📱 安卓客户端模拟 (Virtual Device)
            </span>
            <p className="text-[11px] text-zinc-500 mt-2">真实触控界面，支持演示爬虫及本地分类隔离</p>
          </div>

          <AndroidSimulator 
            library={library}
            isAnalyzing={isAnalyzing}
            onScrape={handleScrapeAndDownload}
            onPlayVideo={handlePlayVideo}
            onDeleteItem={handleDeleteItem}
          />
        </section>

        {/* Right Hand: Extended Workspace Panel & Code Exporter */}
        <section className="flex-1 flex flex-col">
          <DeveloperConsole 
            library={library}
            onPlayVideo={handlePlayVideo}
            onScrapeSample={() => handleScrapeAndDownload("https://www.bilibili.com/video/BV1Tf426Tech")}
            isAnalyzing={isAnalyzing}
          />
        </section>

      </main>

      {/* Immersive HTML5 Media Theater Player Modal overlay */}
      {activePlayingItem && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-md animate-fade-in">
          <div className="bg-white/5 backdrop-blur-xl border border-white/15 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col relative">
            
            {/* Header controls */}
            <div className="flex items-center justify-between p-4.5 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-2">
                <span className="text-indigo-300 text-xs font-bold font-mono px-2 py-0.5 bg-white/10 border border-white/10 rounded uppercase tracking-wider">
                  {activePlayingItem.platform}
                </span>
                <span className="text-xs text-slate-300">/Movies/{activePlayingItem.category}</span>
              </div>
              <button 
                onClick={handleClosePlayer}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 hover:text-white text-slate-300 cursor-pointer border border-white/10 transition-colors"
                title="关闭放映厅"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Canvas screen */}
            <div className="bg-black/40 aspect-video flex items-center justify-center relative group border-b border-white/10">
              <video 
                src={`/api/video-stream?url=${encodeURIComponent(activePlayingItem.videoUrl)}`} 
                poster={activePlayingItem.posterUrl}
                controls 
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>

            {/* Video description footer details */}
            <div className="p-6 bg-slate-950/20 backdrop-blur-md space-y-3.5">
              <div>
                <h3 className="text-md font-bold text-white tracking-tight">{activePlayingItem.title}</h3>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className="text-xs text-indigo-400 font-semibold font-mono">Up主: @{activePlayingItem.author}</span>
                  <span className="text-xs text-zinc-500 font-mono">•</span>
                  <span className="text-xs text-zinc-400">大纲标签: </span>
                  <div className="flex gap-1">
                    {activePlayingItem.tags.map(tag => (
                      <span key={tag} className="text-[10px] bg-white/5 text-slate-300 px-2 py-0.5 rounded border border-white/10 font-bold">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-sans">{activePlayingItem.description}</p>
              
              <div className="pt-3 border-t border-white/15 flex flex-col sm:flex-row gap-3.5 sm:items-center justify-between text-xs text-zinc-500">
                <span>下载体积: {activePlayingItem.fileSize} / 格式: MP4 AVC H264</span>
                <div className="flex flex-wrap gap-2">
                  <a 
                    href={activePlayingItem.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex gap-1.5 items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer border border-indigo-500"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>跳转至原始网页 / 原视频</span>
                  </a>
                  <a 
                    href={`/api/proxy-download?url=${encodeURIComponent(activePlayingItem.videoUrl)}&filename=${encodeURIComponent(`[${activePlayingItem.category}]_${activePlayingItem.title}.mp4`)}`}
                    className="flex gap-1.5 items-center px-4 py-2 bg-white text-slate-950 hover:bg-slate-200 font-bold text-xs rounded-xl shadow-lg transition-colors cursor-pointer border border-white/10"
                    download
                  >
                    <Download className="w-4 h-4 text-slate-950" />
                    <span>下载 MP4 仿真包</span>
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
