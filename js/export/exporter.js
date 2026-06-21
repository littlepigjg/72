import { downloadFile, downloadBlob, canvasToBlob } from '../utils/download.js';
import { rgbToHex } from '../utils/color.js';

function exportPNG(canvas, filename = 'qrcode.png') {
    return canvasToBlob(canvas, 'image/png').then((blob) => {
        downloadBlob(blob, filename);
    });
}

function generateSVG(qrData, fusedData, options = {}) {
    const {
        margin = 4,
        dotStyle = 'square',
        scale = 10,
        bgColor = { r: 255, g: 255, b: 255 }
    } = options;
    
    const size = qrData.size;
    const totalSize = (size + margin * 2) * scale;
    
    let svg = '';
    svg += `<?xml version="1.0" encoding="UTF-8"?>\n`;
    svg += `<svg xmlns="http://www.w3.org/2000/svg" `;
    svg += `width="${totalSize}" height="${totalSize}" `;
    svg += `viewBox="0 0 ${totalSize} ${totalSize}">\n`;
    
    const bgHex = rgbToHex(bgColor);
    svg += `  <rect width="${totalSize}" height="${totalSize}" fill="${bgHex}"/>\n`;
    
    svg += `  <g transform="translate(${margin * scale}, ${margin * scale})">\n`;
    
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const module = fusedData[row][col];
            if (module.isDark) {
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
    downloadFile,
    downloadBlob
};
