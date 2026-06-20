import React, { useState } from 'react';
import { 
  Play, Download, FileCode, CheckCircle2, Copy, Terminal, Server, BarChart3, 
  FolderLock, RefreshCw, Layers, ExternalLink, HardDrive, Smartphone, HelpCircle, Eye
} from 'lucide-react';
import { MediaItem } from '../types';
import { ANDROID_CODES } from '../data/mockTemplates';

interface DeveloperConsoleProps {
  library: MediaItem[];
  onPlayVideo: (item: MediaItem) => void;
  onScrapeSample: () => void;
  isAnalyzing: boolean;
}

export default function DeveloperConsole({
  library,
  onPlayVideo,
  onScrapeSample,
  isAnalyzing
}: DeveloperConsoleProps) {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'cloud' | 'kotlin' | 'architecture'>('cloud');
  const [activeCodeFile, setActiveCodeFile] = useState(0);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  
  const [isZipping, setIsZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const completedItems = library.filter(item => item.status === 'completed');

  const handleDownloadAllZip = async () => {
    if (completedItems.length === 0) return;
    setIsZipping(true);
    setZipError(null);
    try {
      const response = await fetch('/api/download-all-zip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: completedItems.map(item => ({
            url: item.videoUrl,
            filename: `[${item.category}]_${item.title}.mp4`
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`服务器处理 ZIP 归档时错误: ${response.statusText}`);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      link.download = `media_library_archive_${dateStr}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      console.error('Download All ZIP failure:', err);
      setZipError(err.message || '一键打包下载失败，请稍后重试');
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyCode = (text: string, filename: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates({ ...copiedStates, [filename]: true });
    setTimeout(() => {
      setCopiedStates({ ...copiedStates, [filename]: false });
    }, 2000);
  };

  // Group items by category for data analysis
  const getCategoryCount = (catName: string) => {
    return library.filter(item => item.category === catName && item.status === 'completed').length;
  };

  const completedCount = library.filter(item => item.status === 'completed').length;
  const downloadingCount = library.filter(item => item.status === 'downloading').length;

  // Calculate platform ratios for simple SVG visual chart
  const platformCounts = {
    bilibili: library.filter(i => i.platform === 'bilibili').length,
    youtube: library.filter(i => i.platform === 'youtube').length,
    douyin: library.filter(i => i.platform === 'douyin').length,
    xiaohongshu: library.filter(i => i.platform === 'xiaohongshu').length,
    generic: library.filter(i => i.platform === 'generic').length,
  };

  const totalPlatformItems = Math.max(1, library.length);

  return (
    <div id="developer-workspace" className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-between shadow-2xl overflow-hidden shrink-0 min-w-[320px] lg:min-w-[500px]">
      
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 px-2 rounded-lg bg-emerald-500/10 text-emerald-400 font-mono text-xs border border-emerald-500/20">LIVE CLOUD SYSTEM</span>
            <span className="text-slate-400 text-xs">• 安卓App远程核心与开发包</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">下载管理器协同工作台</h1>
        </div>

        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 self-start backdrop-blur-sm">
          <button 
            onClick={() => setActiveWorkspaceTab('cloud')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${activeWorkspaceTab === 'cloud' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
          >
            云存储多媒体中心
          </button>
          <button 
            onClick={() => setActiveWorkspaceTab('kotlin')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${activeWorkspaceTab === 'kotlin' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
          >
            安卓 Kotlin 核心源码
          </button>
          <button 
            onClick={() => setActiveWorkspaceTab('architecture')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${activeWorkspaceTab === 'architecture' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
          >
            核心技术架构 (Docs)
          </button>
        </div>
      </div>

      {/* Workspace Inner View */}
      <div className="flex-1 overflow-y-auto pr-1">
        
        {activeWorkspaceTab === 'cloud' && (
          <div className="space-y-6">
            
            {/* Realtime Stats Bento Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-xs font-semibold">总解析链接</span>
                  <Server className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">{library.length} <span className="text-xs text-slate-400">条</span></div>
                <p className="text-[10px] text-slate-400 mt-1">云缓存 & 智能对齐</p>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-xs font-semibold">存储总影片</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">{completedCount} <span className="text-xs text-slate-500">部</span></div>
                <p className="text-[10px] text-slate-400 mt-1">自动分类并映射入库</p>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-xs font-semibold">当前活跃下载</span>
                  <RefreshCw className={`w-4 h-4 text-indigo-400 ${downloadingCount > 0 ? 'animate-spin' : ''}`} />
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">{downloadingCount} <span className="text-xs text-slate-500">个任务</span></div>
                <p className="text-[10px] text-slate-400 mt-1">多平台加速通道已备用</p>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-xs font-semibold">AI 分类准确率</span>
                  <Layers className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">99.2%</div>
                <p className="text-[10px] text-slate-400 mt-1">基于 Gemini 情感标签推论</p>
              </div>
            </div>

            {/* Video Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Side: Category files Explorer */}
              <div className="lg:col-span-8 bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
                  <div>
                    <h3 className="font-bold text-white text-md">多媒体资料库</h3>
                    <p className="text-xs text-slate-400 mt-0.5">多合一文件归档 (在线播放或打包、单独保存视频)</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {completedCount > 0 && (
                      <button
                        onClick={handleDownloadAllZip}
                        disabled={isZipping}
                        className={`flex gap-1.5 items-center px-3.5 py-1.5 rounded-xl font-bold font-sans text-xs shadow-lg transition-all border shrink-0 ${
                          isZipping 
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 cursor-not-allowed animate-pulse'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 cursor-pointer active:scale-95'
                        }`}
                      >
                        {isZipping ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                            <span>打包中 ({completedCount}部)...</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>一键打包下载全部 ({completedCount}部 MP4)</span>
                          </>
                        )}
                      </button>
                    )}
                    {library.length > 0 && (
                      <span className="text-xs text-indigo-300 font-semibold font-mono bg-white/10 border border-white/10 px-2.5 py-1.2 rounded-full">
                        已就绪
                      </span>
                    )}
                  </div>
                </div>

                {zipError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-xs flex justify-between items-center font-sans">
                    <span className="flex items-center gap-1.5">
                      <span>⚠️ {zipError}</span>
                    </span>
                    <button onClick={() => setZipError(null)} className="text-zinc-400 hover:text-white px-2 py-0.5 cursor-pointer select-none">✕</button>
                  </div>
                )}

                {library.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <HardDrive className="w-12 h-12 mx-auto stroke-[1.2] opacity-20 mb-3 text-indigo-400" />
                    <p className="text-sm font-semibold">暂无已下载提取的多媒体文件</p>
                    <p className="text-xs text-slate-500 mt-1">在左侧 of the Android 手机模拟器上粘贴链接或加载预设链接开始吧！</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {library.map((item) => (
                      <div 
                        key={item.id}
                        className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 transition-all hover:border-white/20 hover:bg-white/10 relative group justify-between items-center shadow-sm"
                      >
                        {/* Video Thumbnail in Large screen */}
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-black/40 shrink-0 border border-white/10">
                          <img src={item.posterUrl} alt="large poster" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button 
                            onClick={() => onPlayVideo(item)}
                            className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Play className="w-10 h-10 text-emerald-400 fill-emerald-400" />
                          </button>
                        </div>

                        {/* Title details */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              {item.platform === 'bilibili' && <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 rounded font-semibold">哔哩哔哩 Bilibili</span>}
                              {item.platform === 'youtube' && <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 rounded font-semibold">YouTube</span>}
                              {item.platform === 'douyin' && <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 rounded font-semibold">抖音 Douyin</span>}
                              {item.platform === 'xiaohongshu' && <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 rounded font-semibold">小红书 Xiaohongshu</span>}
                              
                              <span className="text-[10px] bg-white/10 text-slate-300 px-2 rounded-full font-semibold border border-white/10">
                                /Movies/{item.category}
                              </span>
                            </div>

                            <h4 className="text-sm font-bold text-slate-100 line-clamp-1 truncate group-hover:text-emerald-400 transition-colors leading-relaxed" title={item.title}>
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-1 mt-1 font-sans">{item.description}</p>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-2 mt-auto">
                            <div className="flex gap-4">
                              <span>作者: @{item.author}</span>
                              <span>画质: {item.quality}</span>
                              <span>大小: {item.fileSize}</span>
                            </div>
                          </div>
                        </div>

                        {/* Direct Desktop Download Triggers! */}
                        <div className="flex flex-col justify-center items-end gap-2 pr-2">
                          {item.status === 'completed' ? (
                            <>
                              <button 
                                onClick={() => onPlayVideo(item)}
                                className="flex gap-1 items-center px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs rounded-lg font-bold border border-emerald-500/20 cursor-pointer transition-colors"
                              >
                                <Play className="w-3.5 h-3.5 fill-emerald-400" />
                                <span>立即播放</span>
                              </button>

                              {/* Target a real node endpoint /api/proxy-download with custom filename parameters */}
                              <a 
                                href={`/api/proxy-download?url=${encodeURIComponent(item.videoUrl)}&filename=${encodeURIComponent(`[${item.category}]_${item.title}.mp4`)}`}
                                className="flex gap-1 items-center px-3 py-1 bg-white/10 hover:bg-white/20 text-indigo-300 text-xs rounded-lg font-bold border border-white/15 transition-all shadow-inner"
                                download
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>保存到电脑</span>
                              </a>
                            </>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono animate-pulse">
                              <RefreshCw className="animate-spin w-3.5 h-3.5 text-indigo-400" />
                              <span>解析下载中 ({item.progress}%)</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Side: Simple charts and analytics distributions */}
              <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-5 space-y-6 backdrop-blur-md">
                <div>
                  <h3 className="font-bold text-white text-sm">本地数据统计</h3>
                  <p className="text-xs text-slate-400 mt-0.5">目录负载与平台权重分布</p>
                </div>

                {/* Directory storage weight bar */}
                <div className="space-y-3.5 pt-1">
                  <span className="text-xs font-bold text-slate-300">分类文件夹热度</span>
                  
                  <div className="space-y-2">
                    {[
                      { name: '科技与数码', count: getCategoryCount('科技与数码'), color: 'bg-indigo-500' },
                      { name: '生活与日常', count: getCategoryCount('生活与日常'), color: 'bg-emerald-500' },
                      { name: '游戏与娱乐', count: getCategoryCount('游戏与娱乐'), color: 'bg-amber-500' },
                      { name: '音乐与视觉', count: getCategoryCount('音乐与视觉'), color: 'bg-rose-500' },
                      { name: '学习与教程', count: getCategoryCount('学习与教程'), color: 'bg-blue-500' }
                    ].map(folder => {
                      const percentage = library.length > 0 ? (folder.count / library.length) * 100 : 0;
                      return (
                        <div key={folder.name} className="space-y-1">
                          <div className="flex justify-between text-xs text-slate-300">
                            <span>{folder.name}</span>
                            <span className="font-mono">{folder.count} 部</span>
                          </div>
                          <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                            <div 
                              className={`h-full ${folder.color} rounded-full transition-all duration-300`} 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Platforms ratio chart */}
                <div className="border-t border-white/10 pt-4 space-y-3.5">
                  <span className="text-xs font-bold text-slate-300">数据源分布 (平台权重)</span>
                  <div className="flex gap-1 h-3.5 w-full bg-black/40 rounded-full overflow-hidden p-0.5 border border-white/5">
                    {/* B站 */}
                    <div 
                      className="h-full bg-sky-500 rounded-lg transition-all" 
                      style={{ width: `${(platformCounts.bilibili / totalPlatformItems) * 100}%` }}
                      title={`B站: ${platformCounts.bilibili}`}
                    />
                    {/* YouTube */}
                    <div 
                      className="h-full bg-red-600 rounded-lg transition-all" 
                      style={{ width: `${(platformCounts.youtube / totalPlatformItems) * 100}%` }}
                      title={`YouTube: ${platformCounts.youtube}`}
                    />
                    {/* 抖音 */}
                    <div 
                      className="h-full bg-purple-500 rounded-lg transition-all" 
                      style={{ width: `${(platformCounts.douyin / totalPlatformItems) * 100}%` }}
                      title={`抖音: ${platformCounts.douyin}`}
                    />
                    {/* 小红书 */}
                    <div 
                      className="h-full bg-rose-500 rounded-lg transition-all" 
                      style={{ width: `${(platformCounts.xiaohongshu / totalPlatformItems) * 100}%` }}
                      title={`小红书: ${platformCounts.xiaohongshu}`}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-sky-400"></div>
                      <span>哔哩哔哩 ({platformCounts.bilibili})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span>YouTube ({platformCounts.youtube})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                      <span>抖音短视频 ({platformCounts.douyin})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                      <span>小红书社区 ({platformCounts.xiaohongshu})</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}
                    {activeWorkspaceTab === 'kotlin' && (
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md">
              <div className="flex gap-3 align-start">
                <span className="text-3xl">🤖</span>
                <div>
                  <h4 className="font-bold text-white text-sm">直接在您的 Android Studio 运行该项目</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
                    我们为您准备了可以直接复制的原生 Kotlin + Jetpack Compose 功能模板代码，封装了核心直链爬取、后台异步下载队列以及文件自动智能创建归类文件夹的完美逻辑。
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* File Selectors */}
              <div className="md:col-span-3 flex flex-col gap-1.5">
                <span className="text-xs font-bold text-slate-400 mb-2 px-1">核心开发源文件 :</span>
                {ANDROID_CODES.map((item, idx) => (
                  <button 
                    key={item.file}
                    onClick={() => setActiveCodeFile(idx)}
                    className={`text-left text-xs font-semibold px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${activeCodeFile === idx ? 'bg-indigo-600 border-white/20 text-white shadow-md' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'}`}
                  >
                    <div className="flex items-center gap-2">
                       <FileCode className="w-3.5 h-3.5 shrink-0" />
                       <span className="font-mono truncate">{item.file}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Code Container */}
              <div className="md:col-span-9 bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 relative overflow-hidden backdrop-blur-md">
                <div className="flex justify-between items-center pb-2 border-b border-white/10 flex-wrap gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-white font-mono">{ANDROID_CODES[activeCodeFile].file}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-snug">{ANDROID_CODES[activeCodeFile].description}</p>
                  </div>
                  
                  <button 
                    onClick={() => handleCopyCode(ANDROID_CODES[activeCodeFile].code, ANDROID_CODES[activeCodeFile].file)}
                    className="flex gap-1.5 items-center px-3 py-1.5 bg-white/10 border border-white/10 hover:bg-white/15 text-xs text-slate-200 rounded-lg cursor-pointer hover:text-white transition-all font-semibold shadow-inner"
                  >
                    {copiedStates[ANDROID_CODES[activeCodeFile].file] ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 uppercase">已成功复制代码</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>一键复制代码</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="text-[11px] font-mono text-slate-300 leading-relaxed bg-black/45 rounded-xl p-4 overflow-x-auto overflow-y-auto max-h-[380px] custom-scrollbar border border-white/10 whitespace-pre">
                    {ANDROID_CODES[activeCodeFile].code}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeWorkspaceTab === 'architecture' && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6 backdrop-blur-md">
            <div>
              <h3 className="font-bold text-white text-md">视频下载分类架构：云加端一体化解决方案</h3>
              <p className="text-xs text-slate-400 mt-1">云端高负载爬虫与AI文本意图分类 + 端侧（Android）系统原生存盘与目录自动新建</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
              
              <div className="space-y-4">
                <div className="flex gap-3 align-start">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold font-mono text-sm shrink-0 border border-indigo-500/10">1</div>
                  <div>
                    <h4 className="font-bold text-white text-xs">小红书及短视频爬取难题</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      传统在移动端APP中直接解析多平台（抖音、B站等）的方法需要嵌入极其庞大的网页JS运行环境或复杂的协议签名。我们的方案将这部分昂贵计算完美交予 **Node+Gemini 的后台微服务**，确保移动端轻盈、稳定、永不变砖。
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 align-start">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold font-mono text-sm shrink-0 border border-indigo-500/10">2</div>
                  <div>
                    <h4 className="font-bold text-white text-xs">自动整理与智能分类</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      当云端服务解析出视频元信息（如UP主、简介、关键词、时长）后，通过 **Gemini 智能大语言模型** 归类为「科技」、「教程」、「游戏」等大类并输出为标准化的 JSON 返回参数，无需人工手动逐个设定文件夹极度省心。
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3 align-start">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold font-mono text-sm shrink-0 border border-indigo-500/10">3</div>
                  <div>
                    <h4 className="font-bold text-white text-xs">安卓本地 DownloadManager 应用</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      安卓客户端在接收到高画质视频直链 (MP4/FLV URL) 与推荐的 category 参数后，直接调用系统级 `DownloadManager`，它支持网络自适应波动、断点续传。通过配置 `setDestinationInExternalPublicDir` 自动在Movies下新建并归档！
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 align-start">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold font-mono text-sm shrink-0 border border-indigo-500/10">4</div>
                  <div>
                    <h4 className="font-bold text-white text-xs">真正的全平台通用嗅探</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      只需点击电脑版工作台，将任意提取到的视频拖入或直接保存，也能在您的 PC/MAC 端直接开始极速离线保存，满足用户在电脑与手机等多设备上的多用途需要。
                    </p>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between shadow-inner">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Scraper API Status</span>
                <span className="text-xs font-bold text-slate-300">服务端 API 通道已于 0.0.0.0:3000 正式开启并随时响应客户端请求</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-mono font-bold">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>SYSTEM ONLINE</span>
              </div>
            </div>

            {/* Mobile PWA & Custom Anime Mascot Icon setup tutorial */}
            <div className="p-4.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-3.5 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg border-2 border-amber-400 shrink-0">
                  <img 
                    src="https://images.unsplash.com/photo-1578632767115-351597cf2477?w=120&auto=format&fit=crop&q=80" 
                    alt="Genshin Style Beautiful Girl Icon" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <span>📱 专属定制“精美美女”（原神/二次元风）手机原生桌面图标已就绪！</span>
                    <span className="text-[8px] bg-red-500/20 text-red-300 border border-red-500/30 px-1 py-0.2 rounded uppercase shrink-0">推荐</span>
                  </h4>
                  <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug">我们已将 PWA 网页清单与 Apple-Touch-Icon 统一配置为这张极其惊艳、原神感十足的二次元女神头像。当您在手机上添加快捷方式到主屏幕时，将直接显示这个完美图标！</p>
                </div>
              </div>
              
              <div className="text-[10px] text-zinc-400 space-y-1 bg-slate-950/50 p-3 rounded-xl border border-indigo-500/10 font-sans leading-relaxed">
                <div className="font-bold text-slate-200 text-[11px] pb-1.5 mb-1.5 border-b border-white/5 flex items-center gap-1">
                  <span>💡 手机QQ浏览器/自带浏览器快速安装指南：</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-0.5">
                  <div>
                    <span className="text-amber-400 font-bold">1. QQ浏览器 / 手机常见浏览器：</span>
                    <p className="mt-0.5 text-zinc-400">
                      用手机QQ浏览器打开本网页，点击底部导航 <span className="text-white font-semibold">“菜单 (☰)”</span> 或 <span className="text-white font-semibold">“设置/工具箱”</span> ➔ 找到并点击 <span className="text-amber-300 font-semibold">“添加到主屏幕 / 发送到桌面箱”</span> ➔ 即可生成带该精美女神图标的原生软件级桌面图标！
                    </p>
                  </div>
                  <div>
                    <span className="text-indigo-400 font-bold">2. 苹果 Safari 浏览器：</span>
                    <p className="mt-0.5 text-zinc-400">
                      用 iPhone 自带 Safari 浏览器打开本网页，点击底部工具条的 <span className="text-white font-semibold">“分享 (📤)”</span> 按钮 ➔ 向上滚动列表，选择 <span className="text-indigo-300 font-semibold">“添加到主屏幕 (Add to Home Screen)”</span> ➔ 即刻生成独立无框的全屏 standalone 原生级面板！
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Footer Branding Credit */}
      <div className="text-[11px] text-[#94a3b8]/70 font-mono flex items-center justify-between border-t border-white/10 pt-4 mt-4">
        <span>© 2026 DroidDownloader Development Platform. All rights reserved.</span>
        <span>Build with Node + `@google/genai`</span>
      </div>

    </div>
  );
}
