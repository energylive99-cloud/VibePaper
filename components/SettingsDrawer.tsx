
import React from 'react';
import { X, Maximize } from 'lucide-react';
import { AspectRatio } from '../types';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
}

const RATIOS: AspectRatio[] = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen, onClose, aspectRatio, setAspectRatio
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full glass rounded-t-[3rem] p-8 pb-12 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold">Preferences</h2>
          <button onClick={onClose} className="p-2 bg-white/10 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-4 text-white/60">
              <Maximize className="w-4 h-4" />
              <span className="text-sm font-medium uppercase tracking-wider">Aspect Ratio</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {RATIOS.map(r => (
                <button
                  key={r}
                  onClick={() => setAspectRatio(r)}
                  className={`py-3 text-xs rounded-xl font-bold transition-all ${
                    aspectRatio === r ? 'bg-white text-black' : 'bg-white/5 text-white/40'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsDrawer;
