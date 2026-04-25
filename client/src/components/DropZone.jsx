import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export const DropZone = ({ onFilesDropped, disabled }) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragActive(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (disabled) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(Array.from(e.dataTransfer.files));
      e.dataTransfer.clearData();
    }
  }, [disabled, onFilesDropped]);

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesDropped(Array.from(e.target.files));
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`glass rounded-[2rem] border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center p-12 text-center group
        ${isDragActive ? 'dropzone-active scale-[1.02]' : 'border-white/10 hover:border-white/20'}
        ${disabled ? 'opacity-40 cursor-not-allowed grayscale' : 'cursor-pointer'}
      `}
      onClick={() => !disabled && document.getElementById('fileUpload').click()}
    >
      <input 
        type="file" 
        id="fileUpload" 
        multiple 
        className="hidden" 
        onChange={handleFileInput}
        disabled={disabled}
      />
      <div className={`w-20 h-20 rounded-3xl mb-6 flex items-center justify-center transition-all duration-500 ${
        isDragActive ? 'bg-[#4f8eff] text-white rotate-12 scale-110' : 'bg-white/5 text-gray-500 group-hover:bg-white/10 group-hover:text-[#4f8eff]'
      }`}>
        <UploadCloud size={40} strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-bold mb-3 tracking-tight">
        {isDragActive ? 'Drop to Send' : 'Drop files or Click'}
      </h3>
      <p className="text-gray-500 text-sm max-w-[200px] leading-relaxed">
        Securely beam files directly to your peer.
      </p>
    </div>
  );
};
