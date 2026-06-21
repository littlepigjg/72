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
                bgColor: values.bgColor,
                logoImage: values.fusionImage,
                logoSizePercent: values.logoSizePercent
            });
            
        } catch (err) {
            console.error('生成二维码失败:', err);
            this._showError('生成二维码失败: ' + err.message);
        }
    }
    
    _bindExportButtons() {
        const buttons = this.controlPanel.getExportButtons();
        
        buttons.png.addEventListener('click', () => {
            const canvas = this.preview.getCanvas();
            exportPNG(canvas, '艺术二维码.png').catch(err => {
                console.error('导出PNG失败:', err);
            });
        });
        
        buttons.svg.addEventListener('click', () => {
            if (this.currentQRData && this.currentFusedData && this.currentOptions) {
                exportSVG(this.currentQRData, this.currentFusedData, {
                    margin: this.currentOptions.margin,
                    dotStyle: this.currentOptions.dotStyle,
                    scale: 10,
                    bgColor: this.currentOptions.bgColor,
                    logoImage: this.currentOptions.fusionImage,
                    logoSizePercent: this.currentOptions.logoSizePercent
                }, '艺术二维码.svg').catch(err => {
                    console.error('导出SVG失败:', err);
                });
            }
        });
    }
    
    _bindScanButton() {
        const scanBtn = this.controlPanel.getScanButton();
        
        scanBtn.addEventListener('click', async () => {
            this._setScanState('scanning');
            
            try {
                const canvas = this.preview.getCanvas();
                const result = await scanQRFromCanvas(canvas, {
                    originalQR: this.currentQRData,
                    expectedText: this.currentOptions ? this.currentOptions.text : null
                });
                
                if (result.success) {
                    this._setScanState('success', result);
                } else {
                    this._setScanState('error', result);
                }
            } catch (err) {
                console.error('扫描测试失败:', err);
                this._setScanState('error', {
                    message: '扫描过程出错: ' + err.message,
                    details: []
                });
            }
        });
    }
    
    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    _setScanState(state, result = null) {
        const el = this.scanResultEl;
        el.className = 'scan-result';
        
        if (state === 'scanning') {
            el.classList.add('scanning');
            el.innerHTML = `
                <span class="scan-icon">⏳</span>
                <p style="font-weight:600;">正在扫描验证二维码...</p>
                <p style="font-size:0.8em;opacity:0.7;margin-top:6px;">正在分析定位图案与模块数据</p>
            `;
        } else if (state === 'success') {
            el.classList.add('success');
            const details = result.details || [];
            const warnings = result.warnings || [];
            
            const detailsHtml = details.map(d => 
                `<div style="font-size:0.85em;margin:5px 0;padding:6px 10px;background:rgba(255,255,255,0.35);border-radius:4px;">${d}</div>`
            ).join('');
            
            const warningsHtml = warnings.length > 0 ? `
                <div style="margin-top:12px;padding:10px;background:rgba(220,53,69,0.15);border-radius:6px;text-align:left;">
                    <div style="font-weight:600;margin-bottom:6px;">⚠️ 注意事项:</div>
                    ${warnings.map(w => `<div style="font-size:0.8em;margin:3px 0;">• ${w}</div>`).join('')}
                </div>
            ` : '';
            
            const textBlock = this.currentOptions ? `
                <div class="scan-text" style="margin-top:14px;text-align:left;">
                    <div style="font-size:0.75em;opacity:0.7;margin-bottom:4px;">📱 扫描后应显示内容:</div>
                    <div style="font-weight:500;word-break:break-all;line-height:1.5;">${this._escapeHtml(this.currentOptions.text)}</div>
                </div>
            ` : '';
            
            const accuracyBlock = result.matrixAccuracy ? `
                <div style="margin-top:10px;font-size:0.8em;">
                    <span style="display:inline-block;padding:4px 10px;background:rgba(40,167,69,0.2);border-radius:12px;font-weight:600;">
                        模块匹配: ${(result.matrixAccuracy.accuracy * 100).toFixed(1)}%
                    </span>
                </div>
            ` : '';
            
            el.innerHTML = `
                <span class="scan-icon" style="font-size:2.5rem;">✅</span>
                <p style="font-size:1.1rem;font-weight:700;margin-top:4px;">${result.message || '扫描成功！'}</p>
                <p style="font-size:0.95em;margin-top:8px;font-weight:600;">
                    可扫描性评分: <span style="font-size:1.2em;">${result.score}</span>/${result.maxScore}
                </p>
                ${accuracyBlock}
                <div style="margin-top:12px;text-align:left;">${detailsHtml}</div>
                ${warningsHtml}
                ${textBlock}
            `;
        } else if (state === 'error') {
            el.classList.add('error');
            const details = result.details || [];
            const warnings = result.warnings || [];
            
            const detailsHtml = details.length > 0 ? details.map(d => 
                `<div style="font-size:0.85em;margin:5px 0;padding:6px 10px;background:rgba(255,255,255,0.35);border-radius:4px;">${d}</div>`
            ).join('') : '';
            
            const warningsHtml = warnings.length > 0 ? `
                <div style="margin-top:12px;padding:10px;background:rgba(220,53,69,0.2);border-radius:6px;text-align:left;">
                    <div style="font-weight:600;margin-bottom:6px;">⚠️ 问题详情:</div>
                    ${warnings.map(w => `<div style="font-size:0.8em;margin:3px 0;">• ${w}</div>`).join('')}
                </div>
            ` : '';
            
            const accuracyBlock = result.matrixAccuracy ? `
                <div style="margin-top:10px;font-size:0.8em;">
                    <span style="display:inline-block;padding:4px 10px;background:rgba(220,53,69,0.2);border-radius:12px;font-weight:600;">
                        模块匹配: ${(result.matrixAccuracy.accuracy * 100).toFixed(1)}%
                    </span>
                </div>
            ` : '';
            
            const suggestions = [];
            if (result.warnings && result.warnings.length > 0) {
                suggestions.push('根据上方问题列表调整参数');
            }
            if (!result.matrixAccuracy || result.matrixAccuracy.accuracy < 0.85) {
                suggestions.push('减少 Logo 大小或融合强度');
            }
            suggestions.push('提高容错级别至"较高"或"高"');
            suggestions.push('增加前景与背景色的对比度');
            
            el.innerHTML = `
                <span class="scan-icon" style="font-size:2.5rem;">⚠️</span>
                <p style="font-size:1.1rem;font-weight:700;margin-top:4px;">${result.message || '扫描验证未通过'}</p>
                <p style="font-size:0.95em;margin-top:8px;font-weight:600;">
                    可扫描性评分: <span style="font-size:1.2em;">${result.score || 0}</span>/${result.maxScore || 100}
                </p>
                ${accuracyBlock}
                <div style="margin-top:12px;text-align:left;">${detailsHtml}</div>
                ${warningsHtml}
                <div style="margin-top:14px;padding:10px 12px;background:rgba(0,0,0,0.08);border-radius:6px;text-align:left;">
                    <div style="font-weight:600;margin-bottom:6px;font-size:0.9em;">💡 优化建议:</div>
                    ${suggestions.map(s => `<div style="font-size:0.8em;margin:3px 0;">• ${s}</div>`).join('')}
                </div>
            `;
        } else {
            el.innerHTML = `
                <span class="scan-icon">📷</span>
                <p>点击下方按钮开始扫描测试</p>
                <p style="font-size:0.8em;opacity:0.6;margin-top:6px;">将实际模拟扫码设备分析二维码</p>
            `;
        }
    }
    
    _showError(message) {
        this.scanResultEl.className = 'scan-result error';
        this.scanResultEl.innerHTML = `
            <span class="scan-icon">❌</span>
            <p style="font-weight:600;">出错了</p>
            <p style="font-size:0.85em;margin-top:8px;">${this._escapeHtml(message)}</p>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new ArtQRGenerator();
});
