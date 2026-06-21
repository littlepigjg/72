import { generateQRCode } from './qrcode/encoder.js';
import { generateFusedQR } from './image-fusion/fusion.js';
import { QRPreview } from './ui/preview.js';
import { ControlPanel } from './ui/controls.js';
import { exportPNG, exportSVG } from './export/exporter.js';
import { scanQRFromCanvas } from './scanner/scanner.js';

class ArtQRGenerator {
    constructor() {
        this.preview = new QRPreview('qr-canvas');
        this.controlPanel = new ControlPanel({
            onChange: (values) => this.handleChange(values)
        });
        
        this.currentQRData = null;
        this.currentFusedData = null;
        this.currentOptions = null;
        
        this.scanResultEl = document.getElementById('scan-result');
        
        this._bindExportButtons();
        this._bindScanButton();
        this.generate();
    }
    
    handleChange(values) {
        this.currentOptions = values;
        this.generate();
    }
    
    generate() {
        const values = this.controlPanel.getValues();
        this.currentOptions = values;
        
        try {
            const qrData = generateQRCode(values.text, values.errorLevel);
            this.currentQRData = qrData;
            
            const fusionOptions = {
                fusionIntensity: values.fusionIntensity,
                logoSizePercent: values.logoSizePercent,
                colorStyle: values.colorStyle,
                fgColor: values.fgColor,
                bgColor: values.bgColor,
                gradientStart: values.gradientStart,
                gradientEnd: values.gradientEnd,
                version: qrData.version
            };
            
            const fusedData = generateFusedQR(qrData, values.fusionImage, fusionOptions);
            this.currentFusedData = fusedData;
            
            this.preview.setMargin(values.margin);
            this.preview.render(fusedData, qrData.size, {
                dotStyle: values.dotStyle,
                bgColor: values.bgColor
            });
            
        } catch (err) {
            console.error('生成二维码失败:', err);
        }
    }
    
    _bindExportButtons() {
        const buttons = this.controlPanel.getExportButtons();
        
        buttons.png.addEventListener('click', () => {
            const canvas = this.preview.getCanvas();
            exportPNG(canvas, '艺术二维码.png');
        });
        
        buttons.svg.addEventListener('click', () => {
            if (this.currentQRData && this.currentFusedData) {
                exportSVG(this.currentQRData, this.currentFusedData, {
                    margin: this.currentOptions.margin,
                    dotStyle: this.currentOptions.dotStyle,
                    scale: 10
                }, '艺术二维码.svg');
            }
        });
    }
    
    _bindScanButton() {
        const scanBtn = this.controlPanel.getScanButton();
        
        scanBtn.addEventListener('click', async () => {
            this._setScanState('scanning');
            
            const canvas = this.preview.getCanvas();
            const result = await scanQRFromCanvas(canvas);
            
            if (result.success) {
                this._setScanState('success', result);
            } else {
                this._setScanState('error', result);
            }
        });
    }
    
    _setScanState(state, result = null) {
        const el = this.scanResultEl;
        el.className = 'scan-result';
        
        if (state === 'scanning') {
            el.classList.add('scanning');
            el.innerHTML = `
                <span class="scan-icon">⏳</span>
                <p>正在扫描二维码...</p>
            `;
        } else if (state === 'success') {
            el.classList.add('success');
            const details = result.details || [];
            const detailsHtml = details.map(d => `<div style="font-size:0.8em;margin-top:4px;">✓ ${d}</div>`).join('');
            el.innerHTML = `
                <span class="scan-icon">✅</span>
                <p><strong>扫描成功！</strong></p>
                <p style="font-size:0.85em;margin-top:8px;">可扫描性评分: ${result.score}/${result.maxScore}</p>
                <div style="margin-top:8px;text-align:left;">${detailsHtml}</div>
                <div class="scan-text">${this.currentOptions.text}</div>
            `;
        } else if (state === 'error') {
            el.classList.add('error');
            const details = result.details || [];
            const detailsHtml = details.map(d => `<div style="font-size:0.8em;margin-top:4px;">${d}</div>`).join('');
            el.innerHTML = `
                <span class="scan-icon">⚠️</span>
                <p><strong>${result.message || '扫描失败'}</strong></p>
                <p style="font-size:0.85em;margin-top:8px;">可扫描性评分: ${result.score || 0}/${result.maxScore || 100}</p>
                <div style="margin-top:8px;text-align:left;">${detailsHtml}</div>
                <p style="font-size:0.8em;margin-top:10px;">建议：提高容错级别或降低融合强度</p>
            `;
        } else {
            el.innerHTML = `
                <span class="scan-icon">📷</span>
                <p>点击下方按钮开始扫描测试</p>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new ArtQRGenerator();
});
