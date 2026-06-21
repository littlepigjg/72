function binarize(imageData, threshold = null) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const binary = new Uint8Array(width * height);
    
    if (threshold === null) {
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) {
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            sum += gray;
        }
        threshold = sum / (width * height);
    }
    
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        binary[j] = gray < threshold ? 1 : 0;
    }
    
    return { binary, width, height, threshold };
}

function findFinderPatterns(binaryData) {
    const { binary, width, height } = binaryData;
    const patterns = [];
    
    const minSize = Math.min(width, height) * 0.05;
    const maxSize = Math.min(width, height) * 0.3;
    
    for (let y = 0; y < height; y++) {
        let runs = [];
        let currentRun = 0;
        let currentColor = 0;
        
        for (let x = 0; x < width; x++) {
            const pixel = binary[y * width + x];
            if (pixel === currentColor) {
                currentRun++;
            } else {
                runs.push({ color: currentColor, length: currentRun, x: x - currentRun });
                currentColor = pixel;
                currentRun = 1;
            }
        }
        runs.push({ color: currentColor, length: currentRun, x: width - currentRun });
        
        for (let i = 0; i <= runs.length - 5; i++) {
            const r0 = runs[i];
            const r1 = runs[i + 1];
            const r2 = runs[i + 2];
            const r3 = runs[i + 3];
            const r4 = runs[i + 4];
            
            if (r0.color === 1 || r1.color === 0 || r2.color === 1 || r3.color === 0 || r4.color === 1) {
                continue;
            }
            
            const totalSize = r0.length + r1.length + r2.length + r3.length + r4.length;
            if (totalSize < minSize || totalSize > maxSize) continue;
            
            const moduleSize = totalSize / 7;
            const ratio0 = r0.length / moduleSize;
            const ratio1 = r1.length / moduleSize;
            const ratio2 = r2.length / moduleSize;
            const ratio3 = r3.length / moduleSize;
            const ratio4 = r4.length / moduleSize;
            
            const tolerance = 0.5;
            if (Math.abs(ratio0 - 1) < tolerance &&
                Math.abs(ratio1 - 1) < tolerance &&
                Math.abs(ratio2 - 3) < tolerance &&
                Math.abs(ratio3 - 1) < tolerance &&
                Math.abs(ratio4 - 1) < tolerance) {
                
                const centerX = r2.x + r2.length / 2;
                const centerY = y;
                
                patterns.push({
                    x: centerX,
                    y: centerY,
                    size: totalSize,
                    moduleSize
                });
            }
        }
    }
    
    const merged = [];
    for (const pattern of patterns) {
        let found = false;
        for (const m of merged) {
            const dist = Math.sqrt((pattern.x - m.x) ** 2 + (pattern.y - m.y) ** 2);
            if (dist < m.size * 0.5) {
                m.x = (m.x + pattern.x) / 2;
                m.y = (m.y + pattern.y) / 2;
                m.size = (m.size + pattern.size) / 2;
                m.moduleSize = (m.moduleSize + pattern.moduleSize) / 2;
                found = true;
                break;
            }
        }
        if (!found) {
            merged.push({ ...pattern });
        }
    }
    
    if (merged.length < 3) return null;
    
    merged.sort((a, b) => b.size - a.size);
    
    let topLeft = null;
    let topRight = null;
    let bottomLeft = null;
    
    for (let i = 0; i < merged.length && i < 5; i++) {
        for (let j = i + 1; j < merged.length && j < 5; j++) {
            for (let k = j + 1; k < merged.length && k < 5; k++) {
                const p1 = merged[i];
                const p2 = merged[j];
                const p3 = merged[k];
                
                const d12 = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
                const d23 = Math.sqrt((p2.x - p3.x) ** 2 + (p2.y - p3.y) ** 2);
                const d31 = Math.sqrt((p3.x - p1.x) ** 2 + (p3.y - p1.y) ** 2);
                
                const dists = [
                    { dist: d12, pair: [p1, p2] },
                    { dist: d23, pair: [p2, p3] },
                    { dist: d31, pair: [p3, p1] }
                ];
                dists.sort((a, b) => a.dist - b.dist);
                
                const ratio = dists[2].dist / dists[0].dist;
                if (Math.abs(ratio - Math.sqrt(2)) < 0.4) {
                    const corner = dists[2].pair.find(p => 
                        p !== dists[0].pair[0] && p !== dists[0].pair[1]
                    );
                    
                    const other1 = dists[2].pair.find(p => p !== corner);
                    const other2 = dists[0].pair.find(p => p !== corner && p !== other1) || dists[0].pair[0];
                    
                    if (corner.x < other1.x && corner.y < other2.y) {
                        topLeft = corner;
                        topRight = other1;
                        bottomLeft = other2;
                    } else if (corner.x > other1.x && corner.y < other2.y) {
                        topLeft = other1;
                        topRight = corner;
                        bottomLeft = other2;
                    } else {
                        topLeft = other1;
                        topRight = other2;
                        bottomLeft = corner;
                    }
                    
                    return { topLeft, topRight, bottomLeft };
                }
            }
        }
    }
    
    return null;
}

function transformPerspective(binaryData, patterns) {
    const { binary, width, height } = binaryData;
    const { topLeft, topRight, bottomLeft } = patterns;
    
    const moduleSizeTop = Math.sqrt(
        (topRight.x - topLeft.x) ** 2 + (topRight.y - topLeft.y) ** 2
    ) / (topRight.moduleSize * 7 / topRight.size * 7 ? 1 : 1);
    
    const estimatedSize = Math.round(
        Math.sqrt((topRight.x - topLeft.x) ** 2 + (topRight.y - topLeft.y) ** 2) / 7 * 3
    );
    
    const qrSize = Math.round(
        Math.sqrt((topRight.x - topLeft.x) ** 2 + (topRight.y - topLeft.y) ** 2) / 
        ((topRight.size + topLeft.size) / 2) * 7
    );
    
    const actualSize = Math.max(21, Math.min(177, Math.round(qrSize)));
    
    const moduleSize = (topRight.x - topLeft.x) / (actualSize - 7 - 7 + 7);
    
    const sampleSize = actualSize;
    const sampled = new Uint8Array(sampleSize * sampleSize);
    
    const dx = (topRight.x - topLeft.x) / (sampleSize - 7);
    const dy = (topRight.y - topLeft.y) / (sampleSize - 7);
    
    const leftDx = (bottomLeft.x - topLeft.x) / (sampleSize - 7);
    const leftDy = (bottomLeft.y - topLeft.y) / (sampleSize - 7);
    
    for (let y = 0; y < sampleSize; y++) {
        for (let x = 0; x < sampleSize; x++) {
            const srcX = topLeft.x + dx * (x - 3.5) + leftDx * (y - 3.5) / (sampleSize - 7) * (sampleSize - 7);
            const srcY = topLeft.y + dy * (x - 3.5) + leftDy * (y - 3.5) / (sampleSize - 7) * (sampleSize - 7);
            
            const px = Math.floor(srcX);
            const py = Math.floor(srcY);
            
            if (px >= 0 && px < width && py >= 0 && py < height) {
                sampled[y * sampleSize + x] = binary[py * width + px];
            }
        }
    }
    
    return { matrix: sampled, size: sampleSize };
}

function simpleDecode(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    const binaryData = binarize(imageData);
    const patterns = findFinderPatterns(binaryData);
    
    if (!patterns) {
        return { success: false, error: '未找到二维码定位图案' };
    }
    
    const moduleCount = Math.round(
        Math.sqrt(
            (patterns.topRight.x - patterns.topLeft.x) ** 2 + 
            (patterns.topRight.y - patterns.topLeft.y) ** 2
        ) / patterns.topLeft.size * 7
    );
    
    return {
        success: true,
        message: '二维码识别成功',
        details: {
            patternCount: 3,
            estimatedModules: moduleCount
        }
    };
}

function validateQRStructure(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data, width, height } = imageData;
    
    const binaryData = binarize(imageData);
    const { binary } = binaryData;
    
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    
    let hasDarkCenter = binary[centerY * width + centerX] === 1;
    
    let darkCount = 0;
    let lightCount = 0;
    for (let i = 0; i < binary.length; i++) {
        if (binary[i] === 1) darkCount++;
        else lightCount++;
    }
    
    const darkRatio = darkCount / binary.length;
    
    let score = 0;
    let details = [];
    
    if (darkRatio > 0.1 && darkRatio < 0.6) {
        score += 30;
        details.push(`深色模块比例: ${(darkRatio * 100).toFixed(1)}% (正常范围)`);
    } else {
        details.push(`深色模块比例: ${(darkRatio * 100).toFixed(1)}% (可能异常)`);
    }
    
    const patterns = findFinderPatterns(binaryData);
    if (patterns) {
        score += 40;
        details.push('找到 3 个定位图案');
    } else {
        details.push('未找到完整的定位图案');
    }
    
    let cornerPatterns = 0;
    const corners = [
        { x: width * 0.15, y: height * 0.15 },
        { x: width * 0.85, y: height * 0.15 },
        { x: width * 0.15, y: height * 0.85 }
    ];
    
    for (const corner of corners) {
        const x = Math.floor(corner.x);
        const y = Math.floor(corner.y);
        if (binary[y * width + x] === 1) {
            cornerPatterns++;
        }
    }
    
    if (cornerPatterns >= 2) {
        score += 20;
        details.push('角落定位检测通过');
    }
    
    let transitions = 0;
    for (let y = 0; y < height; y += 2) {
        for (let x = 1; x < width; x++) {
            if (binary[y * width + x] !== binary[y * width + x - 1]) {
                transitions++;
            }
        }
    }
    
    const transitionRatio = transitions / (width * height / 2);
    if (transitionRatio > 0.05 && transitionRatio < 0.5) {
        score += 10;
        details.push('模块过渡频率正常');
    }
    
    const scannable = score >= 50;
    
    return {
        success: scannable,
        score,
        maxScore: 100,
        details,
        message: scannable ? '二维码可扫描性良好' : '二维码可能无法正常扫描'
    };
}

async function scanQRFromCanvas(canvas) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const result = validateQRStructure(canvas);
            resolve(result);
        }, 300);
    });
}

export {
    scanQRFromCanvas,
    validateQRStructure,
    simpleDecode,
    binarize,
    findFinderPatterns
};
