
/**
 * A simple utility to handle image storage persistence
 * This simulates what we would do with Supabase Storage in production
 */

// Store images in localStorage with base64 encoding as a temporary solution
export const storeImage = (imageFile: File, userId: string, prefix = 'content'): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    
    reader.onload = () => {
      try {
        const imageData = reader.result as string;
        const imageKey = `${prefix}_${userId}_${Date.now()}_${imageFile.name}`;
        localStorage.setItem(imageKey, imageData);
        console.log('Image stored with key:', imageKey);
        
        // Return a URL-like string that we'll use to retrieve the image
        resolve(`localimg://${imageKey}`);
      } catch (error) {
        console.error('Error storing image:', error);
        reject(error);
      }
    };
    
    reader.onerror = (error) => {
      console.error('Error reading file:', error);
      reject(error);
    };
  });
};

// Get image data from our storage
export const getImageUrl = (storedPath: string): string => {
  if (!storedPath) return '';
  
  // Handle our local storage protocol
  if (storedPath.startsWith('localimg://')) {
    const imageKey = storedPath.replace('localimg://', '');
    const imageData = localStorage.getItem(imageKey);
    console.log('Getting image with key:', imageKey, 'exists:', !!imageData);
    if (!imageData) {
      console.warn('Image not found in localStorage:', imageKey);
    }
    return imageData || '';
  }
  
  // For external URLs (YouTube thumbnails, etc), return as is
  return storedPath;
};

// Check if a URL is from our local storage
export const isLocalImage = (url: string): boolean => {
  return url && url.startsWith('localimg://');
};

// Extract Instagram post or reel ID from URL
export const extractInstagramId = (url: string): string | null => {
  if (!url) return null;
  
  // Match Instagram post URLs
  const postRegex = /instagram\.com\/p\/([^/?]+)/;
  const postMatch = url.match(postRegex);
  if (postMatch) return postMatch[1];
  
  // Match Instagram reel URLs
  const reelRegex = /instagram\.com\/reel\/([^/?]+)/;
  const reelMatch = url.match(reelRegex);
  if (reelMatch) return reelMatch[1];
  
  return null;
};

// Helpers to debug localStorage images
export const listStoredImages = (): string[] => {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes('content_')) {
      keys.push(key);
    }
  }
  return keys;
};

export const debugStoredImages = (): void => {
  const imageKeys = listStoredImages();
  console.log(`Found ${imageKeys.length} stored images:`, imageKeys);
};
