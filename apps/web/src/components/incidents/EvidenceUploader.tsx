import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, X, FileText } from "lucide-react";

interface EvidenceUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  allowedTypes?: string[];
}

export function EvidenceUploader({
  onFilesSelected,
  maxFiles = 5,
  maxSizeMB = 25,
  allowedTypes = ["image/png", "image/jpeg", "image/jpg", "video/mp4", "application/pdf"]
}: EvidenceUploaderProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (filesList: File[]) => {
    setError("");
    const validFiles: File[] = [];

    // Check count limits
    if (selectedFiles.length + filesList.length > maxFiles) {
      setError(`Maximum file count limit is ${maxFiles}.`);
      return;
    }

    for (const file of filesList) {
      // Validate mime-type
      if (!allowedTypes.includes(file.type)) {
        setError(`Invalid file format: ${file.name}. Allowed: Images, MP4, PDF.`);
        continue;
      }

      // Validate size
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`File exceeds limit (${maxSizeMB}MB): ${file.name}.`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const merged = [...selectedFiles, ...validFiles];
      setSelectedFiles(merged);
      onFilesSelected(merged);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (idx: number) => {
    const updated = selectedFiles.filter((_, i) => i !== idx);
    setSelectedFiles(updated);
    onFilesSelected(updated);
  };

  return (
    <div className="space-y-4">
      <div 
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-slate-800 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer bg-slate-950/40 hover:bg-slate-900/10 transition-colors flex flex-col items-center justify-center space-y-2 group"
      >
        <input 
          type="file" 
          multiple 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
        <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-slate-400 group-hover:text-indigo-400 transition-colors">
          <Upload className="h-5 w-5" />
        </div>
        <p className="text-xs font-bold text-slate-300">Drag & drop files or click to browse</p>
        <p className="text-[10px] text-slate-500">Supports images, MP4 videos, and PDFs up to {maxSizeMB}MB each.</p>
      </div>

      {error && (
        <p className="text-[10px] text-rose-400 font-bold">{error}</p>
      )}

      {selectedFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {selectedFiles.map((file, idx) => {
            const isImage = file.type.startsWith("image/");
            const previewUrl = isImage ? URL.createObjectURL(file) : null;

            return (
              <div key={idx} className="relative group rounded-xl border border-slate-800 bg-slate-950 p-2 overflow-hidden h-24 flex flex-col justify-between items-center text-center">
                <button 
                  type="button"
                  onClick={() => removeFile(idx)} 
                  className="absolute top-1 right-1 p-0.5 rounded bg-slate-900 text-slate-400 hover:text-white border border-slate-850 z-10"
                >
                  <X className="h-3 w-3" />
                </button>

                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center">
                    <FileText className="h-6 w-6 text-indigo-400" />
                    <p className="text-[9px] text-slate-400 font-bold truncate max-w-full px-1 mt-1">{file.name}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export default EvidenceUploader;
