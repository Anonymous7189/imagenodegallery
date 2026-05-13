import exifr from 'exifr';
import { format, differenceInDays } from 'date-fns';

/**
 * Process a list of File objects, extract EXIF, and return the raw image data.
 */
export async function processImagesFromFiles(files, onProgress) {
  const total = files.length;
  let processed = 0;
  const processedImages = [];

  for (const file of files) {
    try {
      // Only parse minimal data to be fast
      const exifData = await exifr.parse(file, {
        gps: true,
        pick: ['DateTimeOriginal', 'Make', 'Model'],
      }).catch(() => null);

      let date = null;
      let coordinates = null;
      let camera = 'Unknown Camera';

      if (exifData) {
        if (exifData.DateTimeOriginal) {
          date = new Date(exifData.DateTimeOriginal);
        }
        if (exifData.latitude != null && exifData.longitude != null) {
          coordinates = { lat: exifData.latitude, lng: exifData.longitude };
        }
        if (exifData.Make || exifData.Model) {
          const make = exifData.Make || '';
          const model = exifData.Model || '';
          camera = `${make} ${model}`.trim();
        }
      }

      // If no EXIF date, fallback to file last modified
      if (!date) {
        date = new Date(file.lastModified);
      }

      const url = URL.createObjectURL(file);

      processedImages.push({
        id: `img-${Date.now()}-${Math.random()}`,
        name: file.name,
        file,
        url,
        date,
        coordinates,
        camera
      });
    } catch (e) {
      console.warn('Failed to process file:', file.name, e);
    }

    processed++;
    if (onProgress) {
      onProgress(Math.round((processed / total) * 100), processed, total);
    }
  }

  // Return the raw processed images so we can re-cluster dynamically
  return processedImages;
}

export function clusterImagesByFeature(images, feature) {
  if (!images || images.length === 0) return [];

  if (feature === 'time') {
    return clusterByTime(images);
  } else if (feature === 'camera') {
    return clusterByCamera(images);
  } else if (feature === 'location') {
    return clusterByLocation(images);
  }
  
  return [];
}

function clusterByTime(images) {
  const sorted = [...images].sort((a, b) => a.date - b.date);
  const groups = [];
  let currentGroup = null;

  for (const img of sorted) {
    if (!currentGroup) {
      currentGroup = createGroup(`group-${img.id}`, format(img.date, 'MMMM do, yyyy'), img);
      groups.push(currentGroup);
      continue;
    }

    const daysDiff = Math.abs(differenceInDays(img.date, currentGroup.date));
    if (daysDiff <= 1) {
      currentGroup.images.push(img);
    } else {
      currentGroup = createGroup(`group-${img.id}`, format(img.date, 'MMMM do, yyyy'), img);
      groups.push(currentGroup);
    }
  }
  return groups;
}

function clusterByCamera(images) {
  const map = new Map();
  for (const img of images) {
    const key = img.camera;
    if (!map.has(key)) {
      map.set(key, createGroup(`group-cam-${Date.now()}-${Math.random()}`, key, img));
    } else {
      map.get(key).images.push(img);
    }
  }
  return Array.from(map.values());
}

function clusterByLocation(images) {
  const map = new Map();
  for (const img of images) {
    // Basic grouping by rough coordinate rounding to group nearby photos
    let key = 'Unknown Location';
    if (img.coordinates) {
      const lat = img.coordinates.lat.toFixed(2); // approx 1km grouping
      const lng = img.coordinates.lng.toFixed(2);
      key = `${lat}, ${lng}`;
    }
    
    if (!map.has(key)) {
      map.set(key, createGroup(`group-loc-${Date.now()}-${Math.random()}`, key, img));
    } else {
      map.get(key).images.push(img);
    }
  }
  return Array.from(map.values());
}

function createGroup(id, title, firstImage) {
  return {
    id,
    title,
    date: firstImage.date,
    images: [firstImage],
    coordinates: firstImage.coordinates,
    camera: firstImage.camera
  };
}
