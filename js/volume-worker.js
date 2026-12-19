// Hilo de fondo: calcula el volumen 3D de cada helado sin congelar la página.
importScripts('volume.js?v=7');
self.onmessage = (e) => {
  const { id, mask, w, h, G } = e.data;
  try {
    const r = self.NiniVolume.build(new Uint8Array(mask), w, h, G);
    self.postMessage({ id, ...r }, [r.pos.buffer, r.uv.buffer, r.normal.buffer, r.index.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err) });
  }
};
