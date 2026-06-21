function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        if (typeof src === 'string') {
            img.src = src;
        } else {
            img.src = URL.createObjectURL(src);
        }
    });
}

function getImageData(img, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;
    let r, g, b;

    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}

function extractDominantColors(imageData, numColors = 5) {
    const pixels = imageData.data;
    const colorMap = {};
    
    for (let i = 0; i < pixels.length; i += 4) {
        const r = Math.floor(pixels[i] / 32) * 32;
        const g = Math.floor(pixels[i + 1] / 32) * 32;
        const b = Math.floor(pixels[i + 2] / 32) * 32;
        const key = `${r},${g},${b}`;
        colorMap[key] = (colorMap[key] || 0) + 1;
    }
    
    const sortedColors = Object.entries(colorMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, numColors)
        .map(([key]) => {
            const [r, g, b] = key.split(',').map(Number);
            return { r, g, b };
        });
    
    return sortedColors;
}

function isFinderPatternArea(row, col, size) {
    const inTopLeft = row < 8 && col < 8;
    const inTopRight = row < 8 && col >= size - 8;
    const inBottomLeft = row >= size - 8 && col < 8;
    return inTopLeft || inTopRight || inBottomLeft;
}

function isAlignmentPatternArea(row, col, size, version) {
    const positions = [];
    if (version >= 2) {
        const interval = Math.floor(version / 7) + 1;
        const step = Math.floor((size - 14) / interval / 2) * 2;
        
        for (let i = 0; i <= interval; i++) {
            let pos = i === 0 ? 6 : size - 7 - i * step;
            positions.push(pos);
        }
    }
    
    for (const r of positions) {
        for (const c of positions) {
            if ((r === 6 && c === 6) || 
                (r === 6 && c === positions[positions.length - 1]) ||
                (r === positions[positions.length - 1] && c === 6)) {
                continue;
            }
            if (Math.abs(row - r) <= 2 && Math.abs(col - c) <= 2) {
                return true;
            }
        }
    }
    return false;
}

function getPixelColor(imageData, x, y, width, height) {
    const px = Math.max(0, Math.min(width - 1, Math.floor(x)));
    const py = Math.max(0, Math.min(height - 1, Math.floor(y)));
    const idx = (py * width + px) * 4;
    return {
        r: imageData.data[idx],
        g: imageData.data[idx + 1],
        b: imageData.data[idx + 2],
        a: imageData.data[idx + 3]
    };
}

function lerpColor(color1, color2, t) {
    return {
        r: Math.round(color1.r + (color2.r - color1.r) * t),
        g: Math.round(color1.g + (color2.g - color1.g) * t),
        b: Math.round(color1.b + (color2.b - color1.b) * t)
    };
}

function fuseImageWithQR(qrMatrix, qrSize, image, options = {}) {
    const {
        fusionIntensity = 0.5,
        logoSizePercent = 0.2,
        colorStyle = 'solid',
        fgColor = { r: 44, g: 62, b: 80 },
        bgColor = { r: 255, g: 255, b: 255 },
        gradientStart = { r: 102, g: 126, b: 234 },
        gradientEnd = { r: 118, g: 75, b: 162 },
        version = 1
    } = options;

    const imgCanvas = document.createElement('canvas');
    const imgCtx = imgCanvas.getContext('2d');
    const workSize = qrSize * 8;
    imgCanvas.width = workSize;
    imgCanvas.height = workSize;
    
    imgCtx.drawImage(image, 0, 0, workSize, workSize);
    const imgData = imgCtx.getImageData(0, 0, workSize, workSize);
    
    const result = [];
    for (let row = 0; row < qrSize; row++) {
        result[row] = [];
        for (let col = 0; col < qrSize; col++) {
            const isModule = qrMatrix[row][col];
            const isProtected = isFinderPatternArea(row, col, qrSize);
            
            const centerX = (col + 0.5) * 8;
            const centerY = (row + 0.5) * 8;
            const imgColor = getPixelColor(imgData, centerX, centerY, workSize, workSize);
            
            let finalFgColor;
            let finalBgColor;
            
            if (colorStyle === 'image-color') {
                const imgHsl = rgbToHsl(imgColor.r, imgColor.g, imgColor.b);
                
                const darkHsl = { h: imgHsl.h, s: Math.min(imgHsl.s, 80), l: 25 };
                const lightHsl = { h: imgHsl.h, s: Math.max(imgHsl.s * 0.3, 10), l: 95 };
                
                finalFgColor = hslToRgb(darkHsl.h, darkHsl.s, darkHsl.l);
                finalBgColor = hslToRgb(lightHsl.h, lightHsl.s, lightHsl.l);
                
            } else if (colorStyle === 'gradient') {
                const t = row / qrSize;
                finalFgColor = lerpColor(gradientStart, gradientEnd, t);
                finalBgColor = bgColor;
            } else {
                finalFgColor = fgColor;
                finalBgColor = bgColor;
            }
            
            let moduleColor = isModule ? finalFgColor : finalBgColor;
            
            if (!isProtected && colorStyle === 'image-color') {
                const blendFactor = isModule ? fusionIntensity * 0.7 : fusionIntensity * 0.3;
                moduleColor = lerpColor(moduleColor, imgColor, blendFactor);
            }
            
            result[row][col] = {
                isDark: isModule,
                color: moduleColor,
                isProtected
            };
        }
    }
    
    return result;
}

function generateFusedQR(qrData, fusionImage, options = {}) {
    const { matrix, size, version } = qrData;
    
    if (fusionImage) {
        return fuseImageWithQR(matrix, size, fusionImage, {
            ...options,
            version
        });
    } else {
        const {
            colorStyle = 'solid',
            fgColor = { r: 44, g: 62, b: 80 },
            bgColor = { r: 255, g: 255, b: 255 },
            gradientStart = { r: 102, g: 126, b: 234 },
            gradientEnd = { r: 118, g: 75, b: 162 }
        } = options;
        
        const result = [];
        for (let row = 0; row < size; row++) {
            result[row] = [];
            for (let col = 0; col < size; col++) {
                const isModule = matrix[row][col];
                const isProtected = isFinderPatternArea(row, col, size);
                
                let moduleColor;
                if (isModule) {
                    if (colorStyle === 'gradient') {
                        const t = row / size;
                        moduleColor = lerpColor(gradientStart, gradientEnd, t);
                    } else {
                        moduleColor = fgColor;
                    }
                } else {
                    moduleColor = bgColor;
                }
                
                result[row][col] = {
                    isDark: isModule,
                    color: moduleColor,
                    isProtected
                };
            }
        }
        return result;
    }
}

export {
    loadImage,
    getImageData,
    generateFusedQR,
    extractDominantColors,
    isFinderPatternArea,
    rgbToHsl,
    hslToRgb,
    lerpColor
};
