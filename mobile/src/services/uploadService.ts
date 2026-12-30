import api from './api';

export interface UploadableAsset {
  uri: string;
  type?: string | null;
  fileName?: string | null;
}

export const uploadService = {
  async uploadImage(asset: UploadableAsset, type = 'general', onProgress?: (percent: number) => void): Promise<string> {
    const formData = new FormData();
    const fileName = asset.fileName || `upload-${Date.now()}.jpg`;
    const mimeType = asset.type || 'image/jpeg';
    formData.append('image', {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob);

    const { data } = await api.post<{ success: boolean; url: string }>(
      `/upload/image?type=${encodeURIComponent(type)}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress(Math.min(100, Math.round((event.loaded * 100) / event.total)));
          }
        },
      }
    );
    return data.url;
  },
};
