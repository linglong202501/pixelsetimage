export function centerCropSquare(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    throw new TypeError('width and height must be finite numbers');
  }
  if (width <= 0 || height <= 0) {
    throw new RangeError('width and height must be > 0');
  }

  const sSize = Math.min(width, height);
  const sx = Math.floor((width - sSize) / 2);
  const sy = Math.floor((height - sSize) / 2);

  return { sx, sy, sSize };
}

export function computeIntegerScale(outSize, pixelSize) {
  if (!Number.isInteger(outSize) || !Number.isInteger(pixelSize)) {
    throw new TypeError('outSize and pixelSize must be integers');
  }
  if (outSize <= 0 || pixelSize <= 0) {
    throw new RangeError('outSize and pixelSize must be > 0');
  }
  if (outSize % pixelSize !== 0) {
    throw new Error('outSize must be divisible by pixelSize');
  }
  return outSize / pixelSize;
}
