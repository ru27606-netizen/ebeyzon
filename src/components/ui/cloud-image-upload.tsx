import React, { useState } from 'react';

export interface CloudImageUploadProps {
  onUpload: (url: string) => void;
}

const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || '/api';

const CloudImageUpload: React.FC<CloudImageUploadProps> = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/upload-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      onUpload(data.url);
    } catch (error) {
      console.error('Error uploading image:', error);
      // Fallback to local URL if upload fails
      const localUrl = URL.createObjectURL(file);
      onUpload(localUrl);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
    </div>
  );
};

export default CloudImageUpload;
