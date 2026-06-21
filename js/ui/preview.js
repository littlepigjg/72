import { createCenteredLogoImage, roundRect } from '../utils/image.js';

class QRPreview {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.moduleSize = 10;
        this.margin = 4;
    }
    
    setSize(size) {
        const totalModules = size + this.margin * 2;
        const pixelSize = totalModules * this.moduleSize;
        this.canvas.width = pixelSize;
        this.canvas.height = pixelSize;
    }
    
    setMargin(margin) {
        this.margin = margin;
    }
    
    setModuleSize(size) {
        this.moduleSize = size;
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawModule(x, y, color, style = 'square') {
        const px = (x + this.margin) * this.moduleSize;
        const py = (y + this.margin) * this.moduleSize;
        const size = this.moduleSize;
        
        this.ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
        
        if (style === 'dot') {
            const centerX = px + size / 2;
            const centerY = py + size / 2;
            const radius = size / 2 * 0.9;
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (style === 'rounded') {
            const r = size * 0.3;
            this.ctx.beginPath();
            roundRect(this.ctx, px, py, size, size, r);
            this.ctx.fill();
        } else {
            this.ctx.fillRect(px, py, size, size);
        }
    }
    
    drawBackground(bgColor) {
        this.ctx.fillStyle = `rgb(${bgColor.r}, ${bgColor.g}, ${bgColor.b})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawLogo(logoImage, logoSizePercent, bgColor) {
        if (!logoImage) return;
        
        const canvasSize = this.canvas.width;
        const { canvas: logoCanvas, logoRect } = createCenteredLogoImage(
            logoImage, canvasSize, logoSizePercent
        );
        
        this.ctx.drawImage(logoCanvas, 0, 0);
    }
    
    render(fusedData, qrSize, options = {}) {
        const {
            dotStyle = 'square',
            bgColor = { r: 255, g: 255, b: 255 },
            logoImage = null,
            logoSizePercent = 0.2
        } = options;
        
        this.setSize(qrSize);
        this.clear();
        
        this.drawBackground(bgColor);
        
        for (let row = 0; row < qrSize; row++) {
            for (let col = 0; col < qrSize; col++) {
                const module = fusedData[row][col];
                if (module.isDark) {
                    this.drawModule(col, row, module.color, dotStyle);
                }
            }
        }
        
        if (logoImage) {
            this.drawLogo(logoImage, logoSizePercent, bgColor);
        }
    }
    
    getCanvas() {
        return this.canvas;
    }
    
    getContext() {
        return this.ctx;
    }
}

export { QRPreview };
