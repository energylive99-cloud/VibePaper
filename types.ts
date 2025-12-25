
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export interface Wallpaper {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface GenerationConfig {
  aspectRatio: AspectRatio;
}
