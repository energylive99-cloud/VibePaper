
import React, { useState, useRef } from 'react';
import { Sparkles, SlidersHorizontal, Loader2, X, RotateCcw } from 'lucide-react';
import SettingsDrawer from './components/SettingsDrawer';
import Lightbox from './components/Lightbox';
import { generateWallpaper } from './services/geminiService';
import { Wallpaper, AspectRatio } from './types';

const SUGGESTED_VIBES = [
  "Cyberpunk Rain", "Minimalist Desert", "Dreamy Pastel Clouds", 
  "Lofi Study Room", "Ghibli Forest", "Abstract Geometry"
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedWallpaper, setSelectedWallpaper] = useState<Wallpaper | null>(null);
  const [remixRef, setRemixRef] = useState<Wallpaper | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("Vibing out...");

  const loadingIntervalRef = useRef<number | null>(null);

  const startLoadingAnimation = () => {
    const messages = [
      "Mixing colors...",
      "Setting the mood...",
      "Applying aesthetic...",
      "Generating pixels...",
      "Almost there..."
    ];
    let i = 0;
    loadingIntervalRef.current = window.setInterval(() => {
      setLoadingMessage(messages[i % messages.length]);
      i++;
    }, 2000);
  };

  const stopLoadingAnimation = () => {
    if (loadingIntervalRef.current) {
      clearInterval(loadingIntervalRef.current);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    startLoadingAnimation();

    try {
      // Generate 2 variations in parallel for the free version to be snappy
      const generationPromises = Array(2).fill(null).map(async (_, idx) => {
        const variationPrompt = idx === 0 ? prompt : `${prompt}, artistic variation, atmospheric, high quality`;
        const url = await generateWallpaper(variationPrompt, { aspectRatio }, remixRef?.url);
        return {
          id: Math.random().toString(36).substr(2, 9),
          url,
          prompt,
          timestamp: Date.now()
        } as Wallpaper;
      });

      const results = await Promise.all(generationPromises);
      setWallpapers(prev => [...results, ...prev]);
      setRemixRef(null);
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: any) {
      console.error(error);
      alert("Something went wrong. Please check your connection or prompt.");
    } finally {
      setIsGenerating(false);
      stopLoadingAnimation();
    }
  };

  const handleSuggestionClick = (vibe: string) => {
    setPrompt(vibe);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] pb-40">
      {/* Header */}
      <header className="sticky top-0 z-30 glass px-6 py-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold gradient-text tracking-tight">VibePaper</h1>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-semibold">Gemini 2.5 Flash</p>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all active:scale-95"
        >
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
        {wallpapers.length === 0 && !isGenerating && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center space-y-6 px-4">
            <div className="p-8 bg-white/5 rounded-[3rem] border border-white/10 relative">
              <Sparkles className="w-12 h-12 text-white/40" />
              <div className="absolute -top-2 -right-2 bg-white text-black text-[10px] px-2 py-1 rounded-full font-bold">FREE</div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">Find your aesthetic</h2>
              <p className="text-sm text-white/40 leading-relaxed max-w-xs mx-auto">
                Describe a vibe, color palette, or mood. VibePaper will craft a custom wallpaper just for you.
              </p>
            </div>
            
            {/* Suggestions Chips */}
            <div className="flex flex-wrap justify-center gap-2 pt-4">
              {SUGGESTED_VIBES.map(vibe => (
                <button
                  key={vibe}
                  onClick={() => handleSuggestionClick(vibe)}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {vibe}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-2 gap-4">
          {isGenerating && (
            <>
              {[1, 2].map(i => (
                <div 
                  key={`skeleton-${i}`} 
                  className="aspect-[9/16] glass rounded-[2rem] animate-pulse flex flex-col items-center justify-center border border-white/5"
                  style={{ aspectRatio: aspectRatio.replace(':', '/') }}
                >
                   <Loader2 className="w-8 h-8 text-white/10 animate-spin" />
                </div>
              ))}
            </>
          )}
          
          {wallpapers.map((wp) => (
            <div 
              key={wp.id} 
              className="relative aspect-[9/16] rounded-[2rem] overflow-hidden glass group active:scale-[0.98] transition-all cursor-pointer border border-white/10"
              style={{ aspectRatio: aspectRatio.replace(':', '/') }}
              onClick={() => setSelectedWallpaper(wp)}
            >
              <img 
                src={wp.url} 
                alt={wp.prompt} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                <p className="text-[11px] text-white/90 leading-tight line-clamp-2 font-medium">{wp.prompt}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Bar Container */}
      <div className="fixed bottom-0 inset-x-0 p-6 pt-0 bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none">
        <div className="max-w-xl mx-auto space-y-4 pointer-events-auto">
          
          {/* Remix State Indicator */}
          {remixRef && (
            <div className="glass px-5 py-3 rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-4 duration-300 border border-white/20">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img src={remixRef.url} className="w-10 h-10 rounded-xl object-cover border border-white/20" />
                  <div className="absolute -top-1 -right-1 bg-white text-black p-0.5 rounded-full">
                    <RotateCcw className="w-2.5 h-2.5" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-white/40 block font-bold">Remix Mode</span>
                  <span className="text-xs font-semibold text-white/90 truncate max-w-[150px] block">Using selected base image</span>
                </div>
              </div>
              <button 
                onClick={() => setRemixRef(null)} 
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Main Input Field */}
          <div className="flex gap-2 p-2.5 glass rounded-[2.5rem] shadow-2xl items-center border border-white/10 backdrop-blur-2xl">
            <div className="pl-4 text-white/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Neon city in the rain..."
              className="flex-1 bg-transparent border-none focus:ring-0 px-2 text-sm font-medium text-white outline-none placeholder:text-white/20"
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            />
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className={`h-12 w-12 rounded-full transition-all flex items-center justify-center ${
                isGenerating || !prompt.trim() ? 'bg-white/5 text-white/10' : 'bg-white text-black hover:scale-105 active:scale-90 shadow-[0_0_20px_rgba(255,255,255,0.3)]'
              }`}
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 fill-current" />}
            </button>
          </div>
        </div>
      </div>

      <SettingsDrawer 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        aspectRatio={aspectRatio}
        setAspectRatio={setAspectRatio}
      />

      <Lightbox 
        wallpaper={selectedWallpaper} 
        onClose={() => setSelectedWallpaper(null)}
        onRemix={(wp) => {
          setRemixRef(wp);
          setPrompt(wp.prompt);
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }}
      />

      {isGenerating && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 glass px-8 py-3 rounded-full border border-white/20 animate-in fade-in zoom-in duration-500 shadow-2xl">
          <div className="flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-white animate-spin" />
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-white/90">{loadingMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
