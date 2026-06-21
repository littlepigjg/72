function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function exportPNG(canvas, filename = 'qrcode.png') {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = filename;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            resolve();
        }, 'image/png');
    });
}

function colorToHex(color) {
    const toHex = (n) => n.toString(16).padStart(2, '0');
    return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

function generateSVG(qrData, fusedData, options = {}) {
    const {
        margin = 4,
        dotStyle = 'square',
        scale = 10
    } = options;
    
    const size = qrData.size;
    const totalSize = (size + margin * 2) * scale;
    
    let svg = '';
    svg += `<?xml version="1.0" encoding="UTF-8"?>\n`;
    svg += `<svg xmlns="http://www.w3.org/2000/svg" `;
    svg += `width="${totalSize}" height="${totalSize}" `;
    svg += `viewBox="0 0 ${totalSize} ${totalSize}">\n`;
    
    let bgColor = '#ffffff';
    if (fusedData && fusedData[0] && fusedData[0][0]) {
        bgColor = colorToHex(fusedData[0][0].color);
    }
    
    svg += `  <rect width="${totalSize}" height="${totalSize}" fill="${bgColor}"/>\n`;
    
    svg += `  <g transform="translate(${margin * scale}, ${margin * scale})">\n`;
    
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const module = fusedData[row][col];
            if (module.isDark) {
                const x = col * scale;
                const y = row * scale;
                const fill = colorToHex(module.color);
                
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
    downloadFile
};
