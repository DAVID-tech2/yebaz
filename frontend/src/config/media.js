const API_URL = import.meta.env.VITE_API_URL || '';
const MEDIA_PROVIDER = (import.meta.env.VITE_MEDIA_PROVIDER || 'local').toLowerCase();
const USE_IMAGEKIT_FOR_LOCAL = String(import.meta.env.VITE_USE_IMAGEKIT_FOR_LOCAL || 'false') === 'true';
const IMAGEKIT_URL_ENDPOINT = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || '').replace(/\/$/, '');
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

export function resolveMediaUrl(url) {
  if (!url) return '/images/brand/yebaz-logo.jpg';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  // ONLY rewrite local /images/ paths when VITE_USE_IMAGEKIT_FOR_LOCAL=true
  if (url.startsWith('/images/') && USE_IMAGEKIT_FOR_LOCAL && IMAGEKIT_URL_ENDPOINT) {
    return `${IMAGEKIT_URL_ENDPOINT}${url}`;
  }
  return url;
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function uploadToImageKit(file, folder = '/yebaz') {
  const authRes = await fetch(`${API_URL}/api/media/imagekit-auth`);
  if (!authRes.ok) throw new Error('ImageKit auth endpoint unavailable.');
  const { token, expire, signature, publicKey } = await authRes.json();

  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', `${Date.now()}-${file.name.replace(/\s+/g, '-')}`);
  formData.append('folder', folder);
  formData.append('publicKey', publicKey);
  formData.append('signature', signature);
  formData.append('expire', String(expire));
  formData.append('token', token);

  const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('ImageKit upload failed.');
  const data = await res.json();
  return data.url;
}

async function uploadToCloudinary(file, folder = 'yebaz') {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary env variables missing.');
  }
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('Cloudinary upload failed.');
  const data = await res.json();
  return data.secure_url;
}

export async function uploadMediaFile(file, folder = '/yebaz') {
  if (!file) throw new Error('No file selected.');

  if (MEDIA_PROVIDER === 'imagekit') {
    try {
      return await uploadToImageKit(file, folder);
    } catch {
      // Fall through to Cloudinary or local preview
    }
  }

  if (MEDIA_PROVIDER === 'cloudinary' || CLOUDINARY_CLOUD_NAME) {
    try {
      return await uploadToCloudinary(file, folder.replace(/^\//, ''));
    } catch {
      // Fall through to local data URL
    }
  }

  // Graceful local fallback so Admin uploads always preview immediately
  return readAsDataUrl(file);
}
