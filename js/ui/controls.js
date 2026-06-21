import { loadImage } from '../image-fusion/fusion.js';

class ControlPanel {
    constructor(options = {}) {
        this.onChange = options.onChange || (() => {});
        this.uploadedImage = null;
        
        this.elements = {};
        this.values = {};
        
        this._initElements();
        this._bindEvents();
        this._updateValues();
    }
    
    _initElements() {
        this.elements = {
            qrText: document.getElementById('qr-text'),
            errorLevel: document.getElementById('error-level'),
            imageUpload: document.getElementById('image-upload'),
            fusionIntensity: document.getElementById('fusion-intensity'),
            fusionValue: document.getElementById('fusion-value'),
            logoSize: document.getElementById('logo-size'),
            logoSizeValue: document.getElementById('logo-size-value'),
            colorStyle: document.getElementById('color-style'),
            fgColor: document.getElementById('fg-color'),
            bgColor: document.getElementById('bg-color'),
            gradientStart: document.getElementById('gradient-start'),
            gradientEnd: document.getElementById('gradient-end'),
            dotStyle: document.getElementById('dot-style'),
            margin: document.getElementById('margin'),
            marginValue: document.getElementById('margin-value'),
            exportPng: document.getElementById('export-png'),
            exportSvg: document.getElementById('export-svg'),
            scanTestBtn: document.getElementById('scan-test-btn'),
            fgColorGroup: document.getElementById('fg-color-group'),
            bgColorGroup: document.getElementById('bg-color-group'),
            gradientGroup: document.getElementById('gradient-group')
        };
    }
    
    _bindEvents() {
        const triggerChange = () => {
            this._updateValues();
            this.onChange(this.values);
        };
        
        this.elements.qrText.addEventListener('input', triggerChange);
        this.elements.errorLevel.addEventListener('change', triggerChange);
        
        this.elements.imageUpload.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    this.uploadedImage = await loadImage(file);
                    triggerChange();
                } catch (err) {
                    console.error('Failed to load image:', err);
                }
            }
        });
        
        this.elements.fusionIntensity.addEventListener('input', (e) => {
            this.elements.fusionValue.textContent = e.target.value;
            triggerChange();
        });
        
        this.elements.logoSize.addEventListener('input', (e) => {
            this.elements.logoSizeValue.textContent = e.target.value;
            triggerChange();
        });
        
        this.elements.colorStyle.addEventListener('change', (e) => {
            this._updateColorControls(e.target.value);
            triggerChange();
        });
        
        this.elements.fgColor.addEventListener('input', triggerChange);
        this.elements.bgColor.addEventListener('input', triggerChange);
        this.elements.gradientStart.addEventListener('input', triggerChange);
        this.elements.gradientEnd.addEventListener('input', triggerChange);
        this.elements.dotStyle.addEventListener('change', triggerChange);
        
        this.elements.margin.addEventListener('input', (e) => {
            this.elements.marginValue.textContent = e.target.value;
            triggerChange();
        });
    }
    
    _updateColorControls(colorStyle) {
        if (colorStyle === 'gradient') {
            this.elements.fgColorGroup.style.display = 'none';
            this.elements.bgColorGroup.style.display = 'block';
            this.elements.gradientGroup.style.display = 'block';
        } else if (colorStyle === 'image-color') {
            this.elements.fgColorGroup.style.display = 'none';
            this.elements.bgColorGroup.style.display = 'none';
            this.elements.gradientGroup.style.display = 'none';
        } else {
            this.elements.fgColorGroup.style.display = 'block';
            this.elements.bgColorGroup.style.display = 'block';
            this.elements.gradientGroup.style.display = 'none';
        }
    }
    
    _hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }
    
    _updateValues() {
        this.values = {
            text: this.elements.qrText.value || 'https://example.com',
            errorLevel: this.elements.errorLevel.value,
            fusionImage: this.uploadedImage,
            fusionIntensity: parseInt(this.elements.fusionIntensity.value) / 100,
            logoSizePercent: parseInt(this.elements.logoSize.value) / 100,
            colorStyle: this.elements.colorStyle.value,
            fgColor: this._hexToRgb(this.elements.fgColor.value),
            bgColor: this._hexToRgb(this.elements.bgColor.value),
            gradientStart: this._hexToRgb(this.elements.gradientStart.value),
            gradientEnd: this._hexToRgb(this.elements.gradientEnd.value),
            dotStyle: this.elements.dotStyle.value,
            margin: parseInt(this.elements.margin.value)
        };
    }
    
    getValues() {
        return this.values;
    }
    
    getExportButtons() {
        return {
            png: this.elements.exportPng,
            svg: this.elements.exportSvg
        };
    }
    
    getScanButton() {
        return this.elements.scanTestBtn;
    }
    
    hasUploadedImage() {
        return this.uploadedImage !== null;
    }
}

export { ControlPanel };
