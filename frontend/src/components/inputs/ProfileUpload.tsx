import React, { useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, User, X } from 'lucide-react';

interface ProfileUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  required?: boolean;
}

export const ProfileUpload: React.FC<ProfileUploadProps> = ({
  value,
  onChange,
  error,
  required,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value) { setPreviewUrl(null); return; }
    const url = URL.createObjectURL(value);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] },
    maxSize: 2 * 1024 * 1024,
    multiple: false,
    onDrop: (files) => { if (files[0]) onChange(files[0]); },
  });

  const hasPhoto = !!previewUrl;

  return (
    <div className="flex flex-col gap-1.5">

      {/* ── Drop Zone ── */}
      <div
        {...getRootProps()}
        className={`
          group relative flex items-center gap-4 rounded-2xl border-2 border-dashed
          px-4 py-3 cursor-pointer transition-all duration-200 ease-out overflow-hidden
          ${isDragActive
            ? 'border-[#0B2147]/50 bg-blue-50/60 scale-[1.01]'
            : hasPhoto
              ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400 hover:bg-emerald-50/50'
              : 'border-[#C8D8EC] bg-gradient-to-br from-slate-50 to-blue-50/40 hover:border-[#0B2147]/30 hover:bg-blue-50/40'
          }
        `}
      >
        <input {...getInputProps()} />

        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-100/30" />
        <div className="pointer-events-none absolute -left-4 -bottom-5 h-14 w-14 rounded-full bg-slate-100/50" />

        {/* ── Avatar Circle ── */}
        <div className="relative flex-shrink-0 h-[60px] w-[60px]">
          {/* Outer pulsing ring when empty */}
          {!hasPhoto && !isDragActive && (
            <span className="absolute inset-0 rounded-full border-2 border-blue-300/50 animate-ping opacity-30 pointer-events-none" />
          )}

          <div className="relative h-full w-full rounded-full overflow-hidden shadow-md ring-2 ring-white">
            {hasPhoto ? (
              <img src={previewUrl!} alt="Profile Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700">
                <User className="h-7 w-7 text-white/80" strokeWidth={1.5} />
              </div>
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="h-5 w-5 text-white drop-shadow" />
            </div>
          </div>

          {/* Camera badge */}
          <span className="absolute -bottom-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white bg-blue-600 shadow-sm">
            <Camera className="h-2.5 w-2.5 text-white" />
          </span>
        </div>

        {/* ── Text ── */}
        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
          <div className="flex items-baseline gap-1">
            <span className="text-[14px] font-bold text-slate-800">Profile Photo</span>
            {required && <span className="text-red-500 font-bold text-[13px]">*</span>}
          </div>
          <p className="text-[12px] font-medium text-slate-500 leading-snug">
            {isDragActive
              ? '📂 Drop your photo here…'
              : hasPhoto
                ? 'Click or drag anywhere to replace'
                : 'Click anywhere here or drag & drop your photo'}
          </p>
          <p className="text-[11px] text-slate-400">JPG · PNG · WEBP &nbsp;·&nbsp; Max 2 MB</p>
        </div>

        {/* ── Status Badge ── */}
        <div className={`
          flex-shrink-0 flex items-center justify-center h-9 w-9 rounded-full transition-all duration-200
          ${isDragActive
            ? 'bg-blue-500 text-white'
            : hasPhoto
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-blue-100 text-blue-500 group-hover:bg-blue-200 group-hover:text-blue-700'
          }
        `}>
          {hasPhoto ? (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <Upload className="h-4 w-4" />
          )}
        </div>
      </div>

      {/* ── Remove button ── */}
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="self-start flex items-center gap-1 pl-1 text-[11px] font-semibold text-red-400 hover:text-red-600 transition-colors"
        >
          <X className="h-3 w-3" />
          Remove photo
        </button>
      )}

      {/* ── Error ── */}
      {error && (
        <p className="text-[11px] font-medium text-red-500 pl-1" role="alert">{error}</p>
      )}
    </div>
  );
};

export default ProfileUpload;
