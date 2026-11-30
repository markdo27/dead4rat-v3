// ===========================================================================
// DEAD4RAT - MOTION BLOBS + MONOCHROME TRACKING OVERLAY (0 KB, pure JS)
//
// BlobTracker: frame-difference on a 160x90 copy of the camera, then connected
// components. Runs only on fresh camera frames. Drives Motion Gesture FX with
// zero external model downloads.
//
// TrackingOverlay: crisp Swiss-Industrial monochrome (#FFFFFF / JetBrains Mono)
// bounding boxes and corner ticks drawn over the displayed image.
// ===========================================================================

(function () {
class BlobTracker {
    constructor() {
        this.W = 160; this.H = 90;
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.W; this.canvas.height = this.H;
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        this.enabled = false;
        this.threshold = 30;
        this.minArea = 15;
        this.persist = 45;
        this.maxBlobs = 8;
        this.blobs = [];
        this._prev = null;
        const n = this.W * this.H;
        this._bin = new Uint8Array(n);
        this._seen = new Uint8Array(n);
        this._queue = new Int32Array(n);
    }

    get count() { return this.blobs.filter(b => b.ttl > this.persist - 10).length; }

    reset() { this.blobs = []; this._prev = null; this.seq = (this.seq || 0) + 1; }

    process(drawFn) {
        if (!this.enabled) return;
        const { W, H, ctx } = this;
        drawFn(ctx, W, H);
        const cur = ctx.getImageData(0, 0, W, H).data;
        if (!this._prev) { this._prev = new Uint8ClampedArray(cur); return; }
        const bin = this._bin, seen = this._seen, q = this._queue, prev = this._prev;
        const t3 = this.threshold * 3;
        for (let i = 0, p = 0; i < cur.length; i += 4, p++) {
            bin[p] = (Math.abs(cur[i] - prev[i]) + Math.abs(cur[i + 1] - prev[i + 1]) + Math.abs(cur[i + 2] - prev[i + 2])) > t3 ? 1 : 0;
        }
        prev.set(cur);
        seen.fill(0);
        const found = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const s = y * W + x;
            if (!bin[s] || seen[s]) continue;
            let head = 0, tail = 0, minX = x, maxX = x, minY = y, maxY = y, count = 0;
            q[tail++] = s; seen[s] = 1;
            while (head < tail) {
                const c = q[head++];
                const cx = c % W, cy = (c / W) | 0;
                count++;
                if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
                if (cx > 0 && bin[c - 1] && !seen[c - 1]) { seen[c - 1] = 1; q[tail++] = c - 1; }
                if (cx < W - 1 && bin[c + 1] && !seen[c + 1]) { seen[c + 1] = 1; q[tail++] = c + 1; }
                if (cy > 0 && bin[c - W] && !seen[c - W]) { seen[c - W] = 1; q[tail++] = c - W; }
                if (cy < H - 1 && bin[c + W] && !seen[c + W]) { seen[c + W] = 1; q[tail++] = c + W; }
            }
            if (count >= this.minArea) found.push({ x0: minX / W, y0: minY / H, x1: (maxX + 1) / W, y1: (maxY + 1) / H, area: count });
        }
        found.sort((a, b) => b.area - a.area);
        this._merge(found.slice(0, this.maxBlobs));
    }

    _merge(found) {
        if (found.length || this.blobs.length) this.seq = (this.seq || 0) + 1;
        for (const b of this.blobs) { b.ttl--; b.fresh = false; }
        for (const f of found) {
            const fx = (f.x0 + f.x1) / 2, fy = (f.y0 + f.y1) / 2;
            let best = null, bestD = 0.12;
            for (const b of this.blobs) {
                const d = Math.hypot((b.x0 + b.x1) / 2 - fx, (b.y0 + b.y1) / 2 - fy);
                if (d < bestD) { bestD = d; best = b; }
            }
            if (best) {
                for (const k of ['x0', 'y0', 'x1', 'y1']) best[k] += (f[k] - best[k]) * 0.35;
                best.area = f.area; best.ttl = this.persist; best.fresh = true;
            } else {
                this.blobs.push({ ...f, ttl: this.persist, fresh: true, id: (this._nextId = (this._nextId || 0) + 1) });
            }
        }
        this.blobs = this.blobs.filter(b => b.ttl > 0).sort((a, b) => b.area - a.area);
    }

    lead() {
        const b = this.blobs.find(x => x.fresh) || this.blobs[0];
        if (!b) return null;
        return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, strength: Math.min(1, b.area / 600), second: this.blobs[1] || null };
    }
}

class TrackingOverlay {
    constructor() {
        const c = document.createElement('canvas');
        c.className = 'tracking-overlay';
        c.style.cssText = 'position:fixed;pointer-events:none;z-index:2;display:none;';
        document.body.appendChild(c);
        this.canvas = c;
        this.ctx = c.getContext('2d');
        this.visible = false;
    }

    place(disp) {
        const c = this.canvas;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(disp.w * dpr), h = Math.round(disp.h * dpr);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.style.left = disp.left + 'px'; c.style.top = disp.top + 'px';
        c.style.width = disp.w + 'px'; c.style.height = disp.h + 'px';
    }

    setVisible(v) {
        if (v === this.visible) return;
        this.visible = v;
        this.canvas.style.display = v ? 'block' : 'none';
        if (!v) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    draw({ blobs, blobToPx, persist = 45 }) {
        const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.restore();
        ctx.lineJoin = 'miter';
        const mono = '"JetBrains Mono", ui-monospace, monospace';

        if (blobs) {
            blobs.forEach((b, i) => {
                const [ax, ay] = blobToPx(b.x0, b.y0), [bx, by] = blobToPx(b.x1, b.y1);
                const x = Math.min(ax, bx), y = Math.min(ay, by), w = Math.abs(bx - ax), h = Math.abs(by - ay);
                const a = Math.min(1, Math.max(0, b.ttl) / persist) * (i === 0 ? 0.95 : 0.55);
                ctx.strokeStyle = `rgba(255,255,255,${a})`;
                ctx.lineWidth = i === 0 ? 1.5 : 1;
                ctx.strokeRect(x, y, w, h);
                if (i === 0) this._ticks(x, y, w, h, a);
                const tag = `BLOB_${String(b.id % 100).padStart(2, '0')}`;
                ctx.font = `500 10px ${mono}`;
                const tw = ctx.measureText(tag).width + 8;
                ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, a)})`;
                ctx.fillRect(x, y, tw, 15);
                ctx.fillStyle = `rgba(255,255,255,${a})`;
                ctx.fillText(tag, x + 4, y + 11);
            });
        }
    }

    _ticks(x, y, w, h, a) {
        const ctx = this.ctx, t = 10;
        ctx.strokeStyle = `rgba(255,255,255,${a})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
            ctx.moveTo(px, py); ctx.lineTo(px + t * dx, py);
            ctx.moveTo(px, py); ctx.lineTo(px, py + t * dy);
        }
        ctx.stroke();
    }
}

window.D4R.BlobTracker = BlobTracker;
window.D4R.TrackingOverlay = TrackingOverlay;
})();
