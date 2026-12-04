import { strictSurfaceCells } from './map-fx-h3.js?v=20261029-weather-b-roommask';

self.onmessage = ({ data: { bitmap, zone, width, height } }) => {
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d', { willReadFrequently:true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bitmap, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const cells = strictSurfaceCells(data, canvas.width, canvas.height, width, height, zone);
    self.postMessage({ cells });
  } catch (error) {
    self.postMessage({ error:String(error) });
  } finally {
    bitmap.close();
  }
};
