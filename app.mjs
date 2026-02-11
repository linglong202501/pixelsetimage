import { centerCropSquare, computeIntegerScale } from './pixel.mjs';

const PIXEL_SIZE = 64;
const OUT_SIZE = 512;
const SCALE = computeIntegerScale(OUT_SIZE, PIXEL_SIZE);

const els = {
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  originalImg: document.getElementById('originalImg'),
  origPlaceholder: document.getElementById('origPlaceholder'),
  outCanvas: document.getElementById('outCanvas'),
  outPlaceholder: document.getElementById('outPlaceholder'),
  downloadBtn: document.getElementById('downloadBtn'),
  clearBtn: document.getElementById('clearBtn'),
  status: document.getElementById('status'),
};

const smallCanvas = document.createElement('canvas');
smallCanvas.width = PIXEL_SIZE;
smallCanvas.height = PIXEL_SIZE;

const smallCtx = smallCanvas.getContext('2d', { willReadFrequently: false });
const outCtx = els.outCanvas.getContext('2d', { willReadFrequently: false });

let currentObjectUrl = null;
let currentDownloadUrl = null;

function setStatus(message) {
  els.status.textContent = message;
}

function revokeUrl(url) {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch {
    // ignore
  }
}

function clearOutput() {
  revokeUrl(currentObjectUrl);
  currentObjectUrl = null;

  revokeUrl(currentDownloadUrl);
  currentDownloadUrl = null;

  els.originalImg.removeAttribute('src');
  els.originalImg.style.display = 'none';
  els.origPlaceholder.style.display = 'grid';

  outCtx.setTransform(1, 0, 0, 1, 0, 0);
  outCtx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);
  els.outPlaceholder.style.display = 'grid';

  els.downloadBtn.disabled = true;
  els.clearBtn.disabled = true;
  setStatus('');
}

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      return await createImageBitmap(file);
    }
  }

  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
  revokeUrl(url);
  return img;
}

function updateOriginalPreview(file) {
  revokeUrl(currentObjectUrl);
  currentObjectUrl = URL.createObjectURL(file);

  els.originalImg.src = currentObjectUrl;
  els.originalImg.style.display = 'block';
  els.origPlaceholder.style.display = 'none';
}

function drawPixelAvatar(source) {
  const { sx, sy, sSize } = centerCropSquare(source.width, source.height);

  smallCtx.imageSmoothingEnabled = true;
  smallCtx.clearRect(0, 0, PIXEL_SIZE, PIXEL_SIZE);
  smallCtx.drawImage(source, sx, sy, sSize, sSize, 0, 0, PIXEL_SIZE, PIXEL_SIZE);

  outCtx.imageSmoothingEnabled = false;
  outCtx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  outCtx.clearRect(0, 0, PIXEL_SIZE, PIXEL_SIZE);
  outCtx.drawImage(smallCanvas, 0, 0);
  outCtx.setTransform(1, 0, 0, 1, 0, 0);

  els.outPlaceholder.style.display = 'none';
  els.downloadBtn.disabled = false;
  els.clearBtn.disabled = false;
}

async function handleFile(file) {
  if (!file) return;
  if (!file.type || !file.type.startsWith('image/')) {
    setStatus('Please upload an image file.');
    return;
  }

  clearOutput();
  setStatus('Loading image…');
  updateOriginalPreview(file);

  let decoded;
  try {
    decoded = await decodeImage(file);
  } catch (err) {
    setStatus('Could not decode that image. Try a different file.');
    return;
  }

  setStatus('Pixelating…');
  try {
    drawPixelAvatar(decoded);
  } catch {
    setStatus('Something went wrong while pixelating.');
    return;
  }

  setStatus('Ready.');
}

async function downloadPng() {
  els.downloadBtn.disabled = true;
  setStatus('Preparing download…');

  const blob = await new Promise((resolve) => {
    els.outCanvas.toBlob(
      (b) => resolve(b),
      'image/png',
      1,
    );
  });

  if (!blob) {
    setStatus('Download failed (browser blocked the export).');
    els.downloadBtn.disabled = false;
    return;
  }

  revokeUrl(currentDownloadUrl);
  currentDownloadUrl = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = currentDownloadUrl;
  a.download = 'pixel-avatar-512.png';
  document.body.appendChild(a);
  a.click();
  a.remove();

  setStatus('Downloaded.');
  els.downloadBtn.disabled = false;
}

function setupDropzone() {
  function openPicker() {
    els.fileInput.click();
  }

  els.dropzone.addEventListener('click', openPicker);
  els.dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPicker();
    }
  });

  const onDragOver = (e) => {
    e.preventDefault();
    els.dropzone.style.borderColor = 'rgba(25, 169, 116, 0.9)';
  };

  const onDragLeave = () => {
    els.dropzone.style.borderColor = 'rgba(17, 16, 11, 0.28)';
  };

  els.dropzone.addEventListener('dragover', onDragOver);
  els.dropzone.addEventListener('dragleave', onDragLeave);
  els.dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    onDragLeave();
    const file = e.dataTransfer?.files?.[0];
    await handleFile(file);
  });
}

els.fileInput.addEventListener('change', async () => {
  const file = els.fileInput.files?.[0];
  await handleFile(file);
});

els.downloadBtn.addEventListener('click', downloadPng);
els.clearBtn.addEventListener('click', clearOutput);

setupDropzone();
clearOutput();
