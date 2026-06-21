import { rgbToHsl, hslToRgb, lerpColor } from '../utils/color.js';
import { getImageData, getPixelColor, extractDominantColors } from '../utils/image.js';

function isFinderPatternArea(row, col, size) {
    const inTopLeft = row < 8 && col < 8;
    const inTopRight = row < 8 && col >= size - 8;
    const inBottomLeft = row >= size - 8 && col < 8;
    return inTopLeft || inTopRight || inBottomLeft;
}

function fuseImageWithQR(qrMatrix, qrSize, image, options = {}) {
    const {
        fusionIntensity = 0.5,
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
            const imgColor = getPixelColor(imgData, centerX, centerY);
            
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
    generateFusedQR,
    extractDominantColors,
    isFinderPatternArea,
    fuseImageWithQR
};
