import { ImageMap } from '@/lib/types/common.types';

export async function dataUrlToFile(
  dataUrl: string,
  fileName: string
): Promise<File> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return new File([blob], fileName, {
    type: blob.type || 'image/jpeg',
  });
}

export async function uploadImageFile(
  file: File,
  folder: string
): Promise<ImageMap> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to upload image');
  }

  return {
    isS3: true,
    key: data.key,
    url: data.url,
  };
}

export async function deleteStoredImage(
  image?: ImageMap | null
): Promise<void> {
  if (!image?.url) {
    return;
  }

  const response = await fetch(
    `/api/upload?url=${encodeURIComponent(image.url)}`,
    {
      method: 'DELETE',
    }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to delete image');
  }
}
