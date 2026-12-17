import { Directory, File, Paths } from 'expo-file-system';

import { API } from '@/utils/api';
import { type Tour } from '@/utils/tour';

const isWeb = process.env.EXPO_OS === 'web';

function photoDirectory(): Directory {
  return new Directory(Paths.document, 'tour-photos');
}

async function toDataUrl(uri: string): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Kopiert das Foto aus dem Cache in den dauerhaften Dokumentordner. */
export async function persistPhoto(cacheUri: string, tourId: string): Promise<string> {
  if (isWeb) {
    return toDataUrl(cacheUri);
  }
  const directory = photoDirectory();
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  const name = `${tourId}-${Date.now()}.jpg`;
  await new File(cacheUri).copy(new File(directory, name));
  return name;
}

/** Adresse für <Image>: zuerst das lokale Foto, sonst das vom Server. */
export function photoSource(tour: Tour): string | null {
  if (tour.photoFile) {
    return isWeb ? tour.photoFile : new File(photoDirectory(), tour.photoFile).uri;
  }
  return tour.photoUri ? API + tour.photoUri : null;
}

export async function readPhotoBase64(photoFile: string): Promise<string> {
  if (isWeb) {
    return photoFile.slice(photoFile.indexOf(',') + 1);
  }
  return new File(photoDirectory(), photoFile).base64();
}
