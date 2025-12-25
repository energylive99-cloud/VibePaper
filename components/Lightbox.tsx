
import React from 'react';
import { X, Download, Wand2 } from 'lucide-react';
import { Wallpaper } from '../types';

interface LightboxProps {
  wallpaper: Wallpaper | null;
  onClose: () => void;
  onRemix: (wallpaper: Wallpaper) => void;
}

const Lightbox: React.FC<LightboxProps> = ({ wallpaper, onClose, onRemix }) => {
  if (!wallpaper) return null;

  const handleDownload = async () => {
    try {
      const response = await fetch(wallpaper.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vibepaper-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Download failed", e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-10">
        <button onClick={onClose} className="p-3 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <img 
          src={wallpaper.url} 
          alt={wallpaper.prompt}
          className="max-h-full max-w-full rounded-2xl shadow-2xl object-contain animate-in zoom-in-95 duration-300"
        />
      </div>

      <div className="p-8 space-y-4">
        <p className="text-sm text-white/40 italic line-clamp-2 text-center mb-4">
          "{wallpaper.prompt}"
        </p>
        <div className="flex gap-4">
          <button 
            onClick={handleDownload}
            className="flex-1 py-4 glass rounded-2xl flex items-center justify-center gap-2 font-bold active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" /> Download
          </button>
          <button 
            onClick={() => {
              onRemix(wallpaper);
              onClose();
            }}
            className="flex-1 py-4 bg-white text-black rounded-2xl flex items-center justify-center gap-2 font-bold active:scale-95 transition-all"
          >
            <Wand2 className="w-5 h-5" /> Remix
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lightbox;
