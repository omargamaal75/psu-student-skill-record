import React, { useRef } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  currentImageUrl?: string | null;
  selectedFile: File | null;
  removeExisting: boolean;
  onFileSelect: (file: File | null) => void;
  onRemoveToggle: (remove: boolean) => void;
  error?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 500 * 1024;

export function ImageUploadField({
  label,
  currentImageUrl,
  selectedFile,
  removeExisting,
  onFileSelect,
  onRemoveToggle,
  error,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = React.useState<string>('');

  const previewUrl = React.useMemo(() => {
    if (selectedFile) return URL.createObjectURL(selectedFile);
    if (!removeExisting && currentImageUrl) return currentImageUrl;
    return null;
  }, [selectedFile, currentImageUrl, removeExisting]);

  React.useEffect(() => {
    return () => {
      if (selectedFile && previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [selectedFile, previewUrl]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError('');
    const file = e.target.files?.[0] || null;
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError('Only JPG, PNG, and WebP images are allowed.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError('The selected image exceeds the 500 KB maximum limit.');
      e.target.value = '';
      return;
    }
    onRemoveToggle(false);
    onFileSelect(file);
  };

  const displayError = localError || error;

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <p className="mt-0.5 text-xs text-slate-500">
        Optional. JPG, PNG, or WebP only. Maximum 500 KB (1 image per record).
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-4">
        {previewUrl ? (
          <div className="relative h-24 w-32 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img src={previewUrl} alt="Upload preview" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex h-24 w-32 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
            <ImagePlus className="h-6 w-6" />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            {previewUrl ? 'Change Image' : 'Upload Image'}
          </button>

          {previewUrl && (
            <button
              type="button"
              onClick={() => {
                onFileSelect(null);
                onRemoveToggle(true);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove image
            </button>
          )}
        </div>
      </div>

      {displayError && <p className="mt-1.5 text-xs text-red-600">{displayError}</p>}
    </div>
  );
}
