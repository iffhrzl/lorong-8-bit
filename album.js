// The photo album. Pictures from the photo booths and Japan are kept here, in this browser, until you download or delete them.
const ALBUM_KEY = 'lorong-8-bit-album', ALBUM_MOST = 40;
const album = (() => { try { const a = JSON.parse(localStorage.getItem(ALBUM_KEY)); return Array.isArray(a) ? a.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && /^data:image\/png;base64,/.test(p.pic)) : []; } catch { return []; } })();
const keepAlbum = () => { try { localStorage.setItem(ALBUM_KEY, JSON.stringify(album)); return true; } catch { return false; } };
// Says 'full' when there is no room, or 'lost' when the browser would not keep it
function addPhoto(canvas, name) {
  if (album.length >= ALBUM_MOST) return 'full';
  album.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, pic: canvas.toDataURL('image/png') });
  if (keepAlbum()) return 'ok'; album.shift(); return 'lost';
}
function dropPhotos(ids) { for (let i = album.length - 1; i >= 0; i--) if (ids.has(album[i].id)) album.splice(i, 1); keepAlbum(); }
// Photos are kept small. They are made four times bigger, with crisp pixels, when you download them.
async function photoFile(p, n) {
  const im = new Image(); im.src = p.pic; await im.decode(); const c = document.createElement('canvas'); c.width = im.width * 4; c.height = im.height * 4;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, c.width, c.height);
  const blob = await new Promise(done => c.toBlob(done, 'image/png')); return new File([blob], `lorong-8-bit-${p.name.toLowerCase().replace(/[^a-z]+/g, '-')}-${n}.png`, { type: 'image/png' });
}
// On a phone this opens the share sheet, where you can save to your photos. On a computer they simply download.
async function downloadPhotos(list) {
  const files = await Promise.all(list.map((p, i) => photoFile(p, i + 1)));
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files })) try { await navigator.share({ files }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); await new Promise(r => setTimeout(r, 250)); }
  return true;
}
