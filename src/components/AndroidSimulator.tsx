import React, { useState, useEffect } from 'react';
import { 
  Play, Download, Folder, Settings, Smartphone, ArrowRight, Clipboard, 
  Trash2, RefreshCw, Layers, CheckCircle2, Wifi, Battery, Clock, Share2, Info, Eye, ExternalLink
} from 'lucide-react';
import { MediaItem } from '../types';
import { PRESET_LINKS } from '../data/mockTemplates';

interface ScrapeTask {
  url: string;
  rawText: string;
}

interface AndroidSimulatorProps {
  library: MediaItem[];
  isAnalyzing: boolean;
  onScrape: (tasks: ScrapeTask[]) => Promise<void>;
  onPlayVideo: (item: MediaItem) => void;
  onDeleteItem: (id: string) => void;
}

export default function AndroidSimulator({
  library,
  isAnalyzing,
  onScrape,
  onPlayVideo,
  onDeleteItem
}: AndroidSimulatorProps) {
  const [activeTab, setActiveTab] = useState<'scrape' | 'downloads' | 'folders' | 'settings'>('scrape');
  const [inputUrl, setInputUrl] = useState('');
  const [timeStr, setTimeStr] = useState('10:45');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');

  // Keep phone time synced
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setTimeStr(`${hrs}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Quick preset loading helper
  const handleQuickPreset = (url: string) => {
    setInputUrl(url);
    setValidationError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    
    const rawText = inputUrl.trim();
    if (!rawText) return;

    // Intelligent regex matching urls
    const urlRegex = /(https?:\/\/[^\s，。！？、：；“”‘’"'{}\[\]\(\)（）《》<>]+)/i;

    // Split input by lines to support bulk multi-line link pasting
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
    const tasks: ScrapeTask[] = [];

    for (const line of lines) {
      const match = line.match(urlRegex);
      if (match) {
        tasks.push({
          url: match[0],
          rawText: line
        });
      }
    }

    if (tasks.length === 0) {
      setValidationError('未检测到含有 http:// 或 https:// 的有效视频链接！如果是多行批量下载，请确保每行包含一个视频链接。');
      return;
    }

    onScrape(tasks);
    setInputUrl('');
    // Switch to see download queue automatically when a new parse begins
    setActiveTab('downloads');
  };

  // Get list of folders and item counts
  const folders = [
    { name: '科技与数码', color: 'bg-indigo-500', icon: '💻' },
    { name: '生活与日常', color: 'bg-emerald-500', icon: '🏡' },
    { name: '游戏与娱乐', color: 'bg-amber-500', icon: '🎮' },
    { name: '音乐与视觉', color: 'bg-rose-500', icon: '🌸' },
    { name: '学习与教程', color: 'bg-indigo-500', icon: '📚' }
  ];

  // Helper for rendering small logo of the platform
  const getPlatformBadge = (platform: string) => {
    switch (platform) {
      case 'bilibili':
        return <span className="bg-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-sky-500/20">B站</span>;
      case 'youtube':
        return <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-red-500/20">YouTube</span>;
      case 'douyin':
        return <span className="bg-gray-700 text-purple-300 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-purple-500/30">抖音</span>;
      case 'xiaohongshu':
        return <span className="bg-red-600/20 text-red-500 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-red-600/30">小红书</span>;
      default:
        return <span className="bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded text-[10px] font-semibold">视频</span>;
    }
  };

  // Downloading items filter
  const downloadingItems = library.filter(item => item.status === 'downloading' || item.status === 'queued');
  // Completed items filter
  const completedItems = library.filter(item => item.status === 'completed');

  return (
    <div id="android-phone-frame" className="relative mx-auto w-full max-w-[340px] h-[670px] bg-slate-950 border-[6px] border-slate-800 rounded-[38px] shadow-2xl flex flex-col overflow-hidden ring-1 ring-slate-100/10">
      
      {/* Front Speaker & Punch-hole Camera */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-950 rounded-full flex items-center justify-between px-3 z-50">
        <div className="w-16 h-1 bg-slate-800 rounded-full"></div>
        <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-700"></div>
      </div>

      {/* Simulator Status Bar */}
      <div className="w-full h-8 bg-slate-950 text-slate-100 flex items-center justify-between px-6 pt-1 text-[11px] font-mono select-none z-40">
        <span>{timeStr}</span>
        <div className="flex items-center gap-1.5">
          <Wifi className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-[9px] font-bold tracking-tighter text-emerald-400">5G</span>
          <Battery className="w-3.5 h-3.5 text-slate-300 fill-slate-300" />
        </div>
      </div>

      {/* Internal Phone Viewport */}
      <div className="flex-1 bg-slate-900 flex flex-col overflow-hidden text-slate-100 text-sm">
        
        {/* Scrollable Screen Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 custom-scrollbar">
          
          {selectedFolder ? (
            /* Subfolder Items View */
            <div id="subfolder-view">
              <button 
                onClick={() => setSelectedFolder(null)}
                className="mb-3 text-sky-400 text-xs flex items-center gap-1 hover:underline"
              >
                ← 返回主目录
              </button>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">📂</span>
                <h3 className="font-bold text-slate-100 text-sm tracking-tight">{selectedFolder}</h3>
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-mono">
                  {library.filter(i => i.category === selectedFolder && i.status === 'completed').length} 个文件
                </span>
              </div>

              {library.filter(i => i.category === selectedFolder && i.status === 'completed').length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs bg-slate-800/40 rounded-xl p-4 border border-slate-800">
                  <Folder className="w-8 h-8 mx-auto opacity-30 mb-2" />
                  该目录暂无已下载完成的音视频文件。
                  点击“链接解析”去抓取并一键归类到此处。
                </div>
              ) : (
                <div className="space-y-2">
                  {library.filter(i => i.category === selectedFolder && i.status === 'completed').map(item => (
                    <div 
                      key={item.id}
                      className="bg-slate-800/50 hover:bg-slate-800 rounded-xl p-2.5 border border-slate-800/80 flex gap-2.5 transition-colors group align-start"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-700/80">
                        <img 
                          src={item.posterUrl} 
                          alt="video poster"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button 
                          onClick={() => onPlayVideo(item)}
                          className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-90 group-hover:bg-black/60 transition-all"
                        >
                          <Play className="w-5 h-5 text-emerald-400 fill-emerald-400" />
                        </button>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            {getPlatformBadge(item.platform)}
                            <span className="text-[10px] text-slate-400 truncate max-w-[80px]">@{item.author}</span>
                          </div>
                          <h4 className="text-xs font-semibold text-slate-200 line-clamp-1 group-hover:text-emerald-400 transition-colors leading-normal">{item.title}</h4>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                          <span>{item.fileSize} / {item.duration}</span>
                          <a 
                            href={item.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-0.5 text-[9px] text-indigo-400 hover:text-indigo-300 font-sans font-semibold border border-indigo-500/10 hover:border-indigo-500/30 bg-indigo-500/5 px-1.5 py-0.5 rounded transition-all"
                            title="访问此短视频的原发布页面"
                          >
                            <span>原网页</span>
                            <ExternalLink className="w-2.5 h-2.5 text-indigo-400" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Standard Tabs */
            <>
              {activeTab === 'scrape' && (
                <div id="phone-tab-scrape" className="space-y-4">
                  {/* Banner Logo */}
                  <div className="text-center py-2">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-inner mb-2">
                      <Layers className="h-6 w-6" />
                    </div>
                    <h2 className="text-sm font-bold tracking-tight text-white">DroidDownloader</h2>
                    <p className="text-[10px] text-slate-400 mt-1">小红书 · 抖音 · B站 · YouTube 智能爬虫</p>
                  </div>

                  {/* Clipboard Quickpaste Form */}
                  <form onSubmit={handleSubmit} className="space-y-3 bg-slate-800/40 p-3.5 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold text-slate-300">粘贴分享文案或视频链接</label>
                      {inputUrl && (
                        <button 
                          type="button" 
                          onClick={() => { setInputUrl(''); setValidationError(''); }}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors font-medium font-mono"
                        >
                          清空
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <textarea 
                        required
                        rows={3}
                        placeholder="在此粘贴整段复杂的分享文案（如抖音、小红书等），系统会自动提取出包含的视频/笔记链接并解析。"
                        value={inputUrl}
                        onChange={(e) => {
                          setInputUrl(e.target.value);
                          if (validationError) setValidationError('');
                        }}
                        className="w-full bg-slate-950 rounded-xl p-3 text-xs text-slate-100 border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 font-sans resize-none leading-relaxed"
                      />
                    </div>
                    {validationError && (
                      <div className="text-[10px] text-rose-400 font-medium leading-normal bg-rose-950/30 p-2 rounded-lg border border-rose-500/10">
                        {validationError}
                      </div>
                    )}
                    <button 
                      type="submit"
                      disabled={isAnalyzing}
                      className="w-full h-9 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 px-3 shadow-lg"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="animate-spin w-3.5 h-3.5" />
                          <span>正在自动提取分类中...</span>
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>智能识别下载并自动存盘</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Preset Quick Links for sandbox demo */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 px-1">
                      <Clipboard className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[11px] font-bold text-slate-400">预设抓取测试通道(免去寻找音视频直连)：</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {PRESET_LINKS.map((preset, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleQuickPreset(preset.url)}
                          className="bg-slate-950/40 hover:bg-slate-800/80 rounded-xl p-2 text-left border border-slate-800/60 active:scale-[0.98] transition-all flex items-center justify-between group"
                        >
                          <div className="min-w-0 pr-2">
                             <div className="text-[10px] font-medium text-slate-400 truncate">{preset.name}</div>
                             <div className="text-[9px] font-mono text-slate-500 truncate mt-0.5">{preset.url}</div>
                          </div>
                          <span className="text-[10px] text-indigo-400 shrink-0 font-medium group-hover:translate-x-0.5 transition-transform">填入 →</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Flow Guide Card */}
                  <div className="bg-gradient-to-br from-indigo-950/20 to-slate-900 border border-indigo-950 rounded-xl p-2.5">
                    <div className="flex gap-2">
                      <span className="text-base text-indigo-400">💡</span>
                      <div>
                        <h4 className="text-xs font-bold text-indigo-300">自动化引擎工作流</h4>
                        <p className="text-[9.5px] text-slate-400 leading-normal mt-0.5">
                          服务器底层加载 **Gemini 智能化分类模型** 对网页主题进行语境多级分析，自动挑选最相关的目录进行归档，并在下载进程完成后无缝存放到专属存储桶中。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'downloads' && (
                <div id="phone-tab-downloads" className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="font-bold text-white text-xs tracking-tight">下载任务队列</h3>
                    <span className="text-[10px] text-slate-400">
                      进行中 ({downloadingItems.length})
                    </span>
                  </div>

                  {downloadingItems.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 text-xs">
                      <Download className="w-8 h-8 mx-auto stroke-[1.5] text-slate-600 mb-2" />
                      当前无活跃的下载提取进程
                      <br />
                      请粘贴链接开始智能下载。
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {downloadingItems.map(item => (
                        <div 
                          key={item.id}
                          className="bg-slate-950/50 rounded-xl p-2.5 border border-slate-800"
                        >
                          <div className="flex gap-2 mb-2">
                            <div className="relative w-12 h-12 rounded bg-slate-900 overflow-hidden shrink-0">
                              <img src={item.posterUrl} alt="tmp" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <span className="text-[8px] tracking-tight bg-black/50 px-1 py-0.5 rounded text-indigo-300 capitalize">{item.platform}</span>
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-[11px] font-bold text-slate-200 truncate leading-snug">{item.title}</h4>
                              <p className="text-[9px] text-slate-400 truncate mt-0.5">分类: <span className="text-indigo-400 font-semibold">{item.category}</span></p>
                            </div>
                          </div>
                          
                          {/* File Progress Slider */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                              <span>已下载: {item.progress}%</span>
                              <span className="text-emerald-400 font-bold">{item.speed}</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-300"
                                style={{ width: `${item.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Clean History section */}
                  {completedItems.length > 0 && (
                    <div className="pt-2">
                      <div className="flex justify-between items-center text-slate-400 text-xs tracking-tight mb-2 border-t border-slate-800 pt-3">
                        <span className="font-bold">已下载完成 ({completedItems.length})</span>
                      </div>
                      <div className="space-y-2">
                        {completedItems.slice(0, 5).map(item => (
                          <div 
                            key={item.id}
                            className="bg-slate-800/30 rounded-xl p-2 border border-slate-800/50 flex justify-between items-center"
                          >
                            <div className="min-w-0 pr-2">
                              <div className="text-[11px] font-medium text-slate-200 truncate">{item.title}</div>
                              <div className="text-[9px] text-slate-400 font-mono mt-0.5">目录: Movie/{item.category} • {item.fileSize}</div>
                            </div>
                            <button 
                              onClick={() => {
                                setSelectedFolder(item.category);
                              }}
                              className="bg-slate-950 p-1.5 rounded-lg border border-slate-800/60 hover:border-slate-600 text-[10px] text-emerald-400 shrink-0 font-medium whitespace-nowrap"
                            >
                              打开存放
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'folders' && (
                <div id="phone-tab-folders" className="space-y-4">
                  <div className="border-b border-slate-800 pb-2">
                    <h3 className="font-bold text-white text-xs tracking-tight">SD卡自动归档目录</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">所有影片文件已根据AI意图推论，自动储存于相应沙盒文件夹。</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {folders.map(folder => {
                      const count = library.filter(item => item.category === folder.name && item.status === 'completed').length;
                      return (
                        <button 
                          key={folder.name}
                          onClick={() => {
                            setSelectedFolder(folder.name);
                          }}
                          className="bg-slate-950/40 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 p-3 rounded-2xl text-left active:scale-[0.98] transition-all group relative flex flex-col justify-between"
                        >
                          <div className="flex justify-between items-start w-full">
                            <span className="text-lg">{folder.icon}</span>
                            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded-full font-mono text-slate-300 shadow">
                              {count}
                            </span>
                          </div>
                          <div className="mt-4">
                            <h4 className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-400 transition-colors truncate">{folder.name}</h4>
                            <p className="text-[9px] text-slate-500 font-mono mt-1">/Movies/{folder.name}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div id="phone-tab-settings" className="space-y-4">
                  <div className="border-b border-slate-800 pb-2">
                    <h3 className="font-bold text-white text-xs tracking-tight">安卓全局参数配置 (Settings)</h3>
                  </div>

                  <div className="space-y-3.5 bg-slate-800/30 p-3 rounded-2xl border border-slate-800">
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-slate-300">默认主存储目录</div>
                      <div className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                        /storage/emulated/0/Movies/
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-300">智能分类深度：高 (支持Gemini)</div>
                      <p className="text-[10px] text-slate-500 leading-snug">利用 Gemini 模型解析输入视频的作者习惯与大纲，并在客户端利用 Kotlin 系统存储管理器创建多层嵌套隔离。</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] text-slate-400">
                      <span>软件版本</span>
                      <span className="font-mono">v1.4.2-Droid-Release</span>
                    </div>
                  </div>

                  <div className="p-3 bg-indigo-950/20 border border-indigo-900 rounded-xl text-center">
                    <Info className="w-4 h-4 mx-auto text-indigo-400 mb-1" />
                    <span className="text-[10px] text-zinc-400 leading-normal block">
                      安卓版本底层使用 Gradle 和 OkHttp 库调用 Cloud 抓取接口。右侧的开发工作台可一键导出完备的原生 Kotlin 面板工程包以在 Android Studio 快速运行！
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

        </div>

        {/* Android Native Navigation Tab Bar */}
        <div className="h-13 bg-slate-950 border-t border-slate-900 flex items-center justify-around px-2 py-1 shrink-0 z-40 select-none">
          <button 
            onClick={() => {
              setSelectedFolder(null);
              setActiveTab('scrape');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${activeTab === 'scrape' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-200'}`}
          >
            <Layers className="w-4 h-4" />
            <span>智能解析</span>
          </button>
          
          <button 
            onClick={() => {
              setSelectedFolder(null);
              setActiveTab('downloads');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer relative ${activeTab === 'downloads' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-200'}`}
          >
            <Download className="w-4 h-4" />
            <span>任务进程</span>
            {downloadingItems.length > 0 && (
              <span className="absolute top-0 right-3.5 h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
            )}
          </button>

          <button 
            onClick={() => {
              setSelectedFolder(null);
              setActiveTab('folders');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${activeTab === 'folders' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-200'}`}
          >
            <Folder className="w-4 h-4" />
            <span>分类文件夹</span>
          </button>

          <button 
            onClick={() => {
              setSelectedFolder(null);
              setActiveTab('settings');
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${activeTab === 'settings' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-200'}`}
          >
            <Settings className="w-4 h-4" />
            <span>参数调优</span>
          </button>
        </div>

        {/* Dynamic Navigation Indicator Pillar */}
        <div className="w-full bg-slate-950 flex justify-center pb-1">
          <div className="w-24 h-1 bg-slate-600 rounded-full mb-1"></div>
        </div>

      </div>
    </div>
  );
}
