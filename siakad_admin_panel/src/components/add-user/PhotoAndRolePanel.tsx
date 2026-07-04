import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, X } from "lucide-react";

interface PhotoAndRolePanelProps {
  role: string;
  setRole: (role: string) => void;
  onPhotoChange: (file: File | null) => void;
}

export const PhotoAndRolePanel: React.FC<PhotoAndRolePanelProps> = ({
  role,
  setRole,
  onPhotoChange,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onPhotoChange(file);
  };

  const handleRemovePhoto = () => {
    setPreviewUrl(null);
    onPhotoChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Revoke object URL on unmount to prevent memory leak
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="lg:col-span-4 flex flex-col gap-6">
      {/* Profile Photo Upload Box */}
      <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-xl flex flex-col items-center text-center shadow-xs">
        <h3 className="text-sm font-semibold text-on-surface mb-6">
          Profile Photo
        </h3>
        <div className="relative group">
          {/* Circle preview / upload area */}
          <div
            className="w-40 h-40 rounded-full bg-surface-container-high border-2 border-dashed border-outline flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary transition-all relative"
            onClick={() => fileInputRef.current?.click()}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-outline group-hover:text-primary transition-colors">
                <Camera className="w-10 h-10" />
                <span className="text-xs font-medium">Upload Photo</span>
              </div>
            )}

            {/* Hover overlay */}
            {previewUrl && (
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Upload className="w-8 h-8 text-white" />
              </div>
            )}
          </div>

          {/* Remove button */}
          {previewUrl && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="absolute -top-1 -right-1 w-7 h-7 bg-error text-on-error rounded-full flex items-center justify-center shadow-md hover:bg-error/80 transition-colors z-10"
              title="Remove photo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="mt-4 text-xs text-on-surface-variant max-w-[220px]">
          {previewUrl
            ? "Klik gambar untuk mengganti foto"
            : "JPG, PNG, atau WEBP. Maks. 5 MB. Rekomendasi 500×500px."}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>

      {/* User Access Level Dropdown */}
      <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-xs text-left">
        <h3 className="text-sm font-semibold text-on-surface mb-6">
          User Access Level
        </h3>
        <div className="flex flex-col gap-4">
          <label className="text-sm font-semibold text-on-surface-variant">
            System Role <span className="text-error">*</span>
          </label>
          <div className="flex flex-col gap-2">
            {(
              [
                { value: "MAHASISWA", label: "Mahasiswa (Student)", icon: "🎓" },
                { value: "DOSEN", label: "Dosen (Lecturer)", icon: "👨‍🏫" },
                { value: "ADMIN", label: "Admin", icon: "⚙️" },
                { value: "KEUANGAN", label: "Keuangan (Finance)", icon: "💰" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRole(opt.value)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-sm font-medium text-left transition-all ${
                  role === opt.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-outline-variant text-on-surface hover:border-primary/50 hover:bg-surface-container"
                }`}
              >
                <span className="text-base">{opt.icon}</span>
                <span>{opt.label}</span>
                {role === opt.value && (
                  <span className="ml-auto w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
