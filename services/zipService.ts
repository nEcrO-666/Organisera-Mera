
import JSZip from 'jszip';

export async function unzipFile(file: File): Promise<File[]> {
  const zip = new JSZip();
  const contents = await zip.loadAsync(file);
  const files: File[] = [];

  const promises = Object.keys(contents.files).map(async (filename) => {
    const zipEntry = contents.files[filename];
    if (zipEntry.dir) return;

    const blob = await zipEntry.async('blob');
    // Create a new File object from the blob
    const unzippedFile = new File([blob], filename, { type: blob.type || getMimeTypeFromExt(filename) });
    files.push(unzippedFile);
  });

  await Promise.all(promises);
  return files;
}

export async function createZip(files: { name: string; content: string | Blob }[]): Promise<Blob> {
  const zip = new JSZip();
  files.forEach((file) => {
    zip.file(file.name, file.content);
  });
  return await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 9 } });
}

function getMimeTypeFromExt(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    case 'pdf': return 'application/pdf';
    case 'mp3': return 'audio/mpeg';
    case 'wav': return 'audio/wav';
    case 'mp4': return 'video/mp4';
    default: return 'application/octet-stream';
  }
}
