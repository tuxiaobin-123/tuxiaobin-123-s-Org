export interface MediaItem {
  id: string;
  title: string;
  author: string;
  platform: 'bilibili' | 'youtube' | 'xiaohongshu' | 'douyin' | 'generic';
  category: string;
  description: string;
  tags: string[];
  quality: string;
  fileSize: string;
  duration: string;
  videoUrl: string;
  posterUrl: string;
  originalUrl: string;
  scrapedAt: string;
  status: 'queued' | 'downloading' | 'completed' | 'failed';
  progress: number;
  speed: string;
}

export interface DownloadFolder {
  name: string;
  icon: string;
  color: string;
  keywords: string[];
}
