// ===========================================================================
// DEAD4RAT - ON-DEMAND PERSON CUT-OUT (MediaPipe Selfie Segmentation)
//
// Loaded only when the user enables Person Cut-out in Media.
// Heavy @vladmandic/human face/hand/body tracking has been removed to keep
// Terminal Decay lightweight and locked to 60 fps.
// ===========================================================================

(function () {
const SELFIE_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747';

const _scripts = {};
function loadScript(url) {
    if (!_scripts[url]) {
        _scripts[url] = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = url; s.async = true; s.crossOrigin = 'anonymous';
            s.onload = resolve;
            s.onerror = () => { delete _scripts[url]; reject(new Error('Could not download ' + url.split('/').slice(-1)[0])); };
            document.head.appendChild(s);
        });
    }
    return _scripts[url];
}

class MaskEngine {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = 256; this.canvas.height = 144;
        this.ctx = this.canvas.getContext('2d');
        this.state = 'off';   // off | loading | on | error
        this.error = '';
        this.version = 0;
        this._busy = false;
        this._model = null;
    }

    async start() {
        if (this.state === 'on' || this.state === 'loading') return;
        this.state = 'loading'; this.error = '';
        try {
            await loadScript(`${SELFIE_BASE}/selfie_segmentation.js`);
            if (!this._model) {
                const model = new window.SelfieSegmentation({ locateFile: (f) => `${SELFIE_BASE}/${f}` });
                model.setOptions({ modelSelection: 1, selfieMode: false });
                model.onResults((res) => this._onResults(res));
                const warm = document.createElement('canvas'); warm.width = warm.height = 64;
                await model.send({ image: warm });
                this._model = model;
            }
            this.state = 'on';
        } catch (e) {
            this.state = 'error';
            this.error = "Couldn't download the cut-out model - check the connection, then try again";
            console.error('[MaskEngine]', e);
        }
    }

    stop() { this.state = 'off'; }

    _onResults(res) {
        const { ctx, canvas } = this;
        const W = canvas.width, H = canvas.height;
        ctx.globalCompositeOperation = 'copy';
        if (res.segmentationMask) ctx.drawImage(res.segmentationMask, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        this.version++;
    }

    process(video) {
        if (this.state !== 'on' || this._busy || !video || video.readyState < 2) return;
        this._busy = true;
        this._model.send({ image: video }).catch(() => {}).finally(() => { this._busy = false; });
    }
}

window.D4R = Object.assign(window.D4R, { MaskEngine, loadScript });
})();
