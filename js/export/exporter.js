import { downloadFile, downloadBlob, canvasToBlob } from '../utils/download.js';
import { rgbToHex, hexToRgb } from '../utils/color.js';
import { imageToDataUrl } from '../utils/image.js';

function exportPNG(canvas, filename = 'qrcode.png') {
    return canvasToBlob(canvas, 'image/png').then((blob) => {
        downloadBlob(blob, filename);
    });
}

function isValidBgColor(color) {
    if (!color) return false;
    const { r, g, b } = color;
    return typeof r === 'number' && typeof g === 'number' && typeof b === 'number' &&
        r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255;
}

function generateLogoSVG(logoImage, totalSize, logoPercent = 0.2) {
    if (!logoImage) return '';
    
    const logoSize = totalSize * logoPercent;
    const logoOffset = (totalSize - logoSize) / 2;
    const padding = logoSize * 0.08;
    const innerSize = logoSize - padding * 2;
    const cornerRadius = logoSize * 0.15;
    
    const imgAspect = logoImage.width / logoImage.height;
    let drawW, drawH;
    if (imgAspect > 1) {
        drawW = innerSize;
        drawH = innerSize / imgAspect;
    } else {
        drawH = innerSize;
        drawW = innerSize * imgAspect;
    }
    
    const drawX = logoOffset + padding + (innerSize - drawW) / 2;
    const drawY = logoOffset + padding + (innerSize - drawH) / 2;
    
    const dataUrl = imageToDataUrl(logoImage);
    
    return `  <rect x="${logoOffset}" y="${logoOffset}" width="${logoSize}" height="${logoSize}" rx="${cornerRadius}" ry="${cornerRadius}" fill="rgba(255,255,255,0.95)" stroke="rgba(200,200,200,0.5)" stroke-width="${Math.max(1, padding * 0.3)}"/>
  <image x="${drawX}" y="${drawY}" width="${drawW}" height="${drawH}" xlink:href="${dataUrl}"/>
`;
}

function generateSVG(qrData, fusedData, options = {}) {
    const {
        margin = 4,
        dotStyle = 'square',
        scale = 10,
        bgColor = { r: 255, g: 255, b: 255 },
        logoImage = null,
        logoSizePercent = 0.2,
        drawAllModules = false
    } = options;
    
    const size = qrData.size;
    const totalSize = (size + margin * 2) * scale;
    
    const safeBgColor = isValidBgColor(bgColor) ? bgColor : { r: 255, g: 255, b: 255 };
    
    let svg = '';
    svg += `<?xml version="1.0" encoding="UTF-8"?>\n`;
    svg += `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" `;
    svg += `width="${totalSize}" height="${totalSize}" `;
    svg += `viewBox="0 0 ${totalSize} ${totalSize}">\n`;
    
    const bgHex = rgbToHex(safeBgColor);
    svg += `  <rect width="${totalSize}" height="${totalSize}" fill="${bgHex}"/>\n`;
    
    svg += `  <g transform="translate(${margin * scale}, ${margin * scale})">\n`;
    
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const module = fusedData[row][col];
            
            if (drawAllModules || module.isDark) {
                const x = col * scale;
                const y = row * scale;
                const fill = rgbToHex(module.color);
                
                if (dotStyle === 'dot') {
                    const r = scale / 2;
                    svg += `    <circle cx="${x + r}" cy="${y + r}" r="${r * 0.9}" fill="${fill}"/>\n`;
                } else if (dotStyle === 'rounded') {
                    const r = scale * 0.3;
                    svg += `    <rect x="${x}" y="${y}" width="${scale}" height="${scale}" `;
                    svg += `rx="${r}" ry="${r}" fill="${fill}"/>\n`;
                } else {
                    svg += `    <rect x="${x}" y="${y}" width="${scale}" height="${scale}" fill="${fill}"/>\n`;
                }
            }
        }
    }
    
    svg += `  </g>\n`;
    
    if (logoImage) {
        svg += generateLogoSVG(logoImage, totalSize, logoSizePercent);
    }
    
    svg += `</svg>\n`;
    
    return svg;
}

function exportSVG(qrData, fusedData, options = {}, filename = 'qrcode.svg') {
    const svgContent = generateSVG(qrData, fusedData, options);
    downloadFile(svgContent, filename, 'image/svg+xml');
    return Promise.resolve();
}

export {
    exportPNG,
    exportSVG,
    generateSVG,
    generateLogoSVG,
    downloadFile,
    downloadBlob
};
