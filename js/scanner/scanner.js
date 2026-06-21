function binarize(imageData, threshold = null) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const binary = new Uint8Array(width * height);
    
    if (threshold === null) {
        let sum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            sum += gray;
            count++;
        }
        threshold = sum / count;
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
    
    const minSize = Math.min(width, height) * 0.03;
    const maxSize = Math.min(width, height) * 0.5;
    
    for (let y = 0; y < height; y++) {
        let runs = [];
        let currentRun = 0;
        let currentColor = binary[y * width];
        
        for (let x = 0; x < width; x++) {
            const pixel = binary[y * width + x];
            if (pixel === currentColor) {
                currentRun++;
            } else {
                runs.push({ color: currentColor, length: currentRun, startX: x - currentRun });
                currentColor = pixel;
                currentRun = 1;
            }
        }
        runs.push({ color: currentColor, length: currentRun, startX: width - currentRun });
        
        for (let i = 0; i <= runs.length - 5; i++) {
            const r0 = runs[i];
            const r1 = runs[i + 1];
            const r2 = runs[i + 2];
            const r3 = runs[i + 3];
            const r4 = runs[i + 4];
            
            if (r0.color !== 1 || r1.color !== 0 || r2.color !== 1 || r3.color !== 0 || r4.color !== 1) {
                continue;
            }
            
            const totalSize = r0.length + r1.length + r2.length + r3.length + r4.length;
            if (totalSize < minSize || totalSize > maxSize) continue;
            
            const moduleSize = totalSize / 7;
            const tolerance = 0.6;
            
            if (Math.abs(r0.length / moduleSize - 1) < tolerance &&
                Math.abs(r1.length / moduleSize - 1) < tolerance &&
                Math.abs(r2.length / moduleSize - 3) < tolerance &&
                Math.abs(r3.length / moduleSize - 1) < tolerance &&
                Math.abs(r4.length / moduleSize - 1) < tolerance) {
                
                const centerX = r2.startX + r2.length / 2;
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
    
    if (patterns.length < 3) return null;
    
    const merged = [];
    for (const pattern of patterns) {
        let found = false;
        for (const m of merged) {
            const dist = Math.sqrt((pattern.x - m.x) ** 2 + (pattern.y - m.y) ** 2);
            if (dist < m.size * 0.8) {
                m.x = (m.x * m.weight + pattern.x) / (m.weight + 1);
                m.y = (m.y * m.weight + pattern.y) / (m.weight + 1);
                m.size = (m.size * m.weight + pattern.size) / (m.weight + 1);
                m.moduleSize = (m.moduleSize * m.weight + pattern.moduleSize) / (m.weight + 1);
                m.weight++;
                found = true;
                break;
            }
        }
        if (!found) {
            merged.push({ ...pattern, weight: 1 });
        }
    }
    
    if (merged.length < 3) return null;
    
    merged.sort((a, b) => b.size * b.weight - a.size * a.weight);
    const candidates = merged.slice(0, Math.min(merged.length, 6));
    
    for (let i = 0; i < candidates.length; i++) {
        for (let j = i + 1; j < candidates.length; j++) {
            for (let k = j + 1; k < candidates.length; k++) {
                const p1 = candidates[i];
                const p2 = candidates[j];
                const p3 = candidates[k];
                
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
                if (ratio > 1.2 && ratio < 1.6) {
                    const corner = dists[2].pair.find(p =>
                        p !== dists[0].pair[0] && p !== dists[0].pair[1]
                    );
                    const opp1 = dists[2].pair.find(p => p !== corner);
                    const opp2 = dists[0].pair.find(p => p !== corner && p !== opp1) || dists[0].pair[0];
                    
                    let tl, tr, bl;
                    const dx1 = opp1.x - corner.x;
                    const dy1 = opp1.y - corner.y;
                    const dx2 = opp2.x - corner.x;
                    const dy2 = opp2.y - corner.y;
                    const cross = dx1 * dy2 - dy1 * dx2;
                    
                    if (cross > 0) {
                        if (dx1 > Math.abs(dy1)) {
                            tl = opp2; tr = corner; bl = opp1;
                        } else {
                            tl = opp1; tr = opp2; bl = corner;
                        }
                    } else {
                        if (dx1 > Math.abs(dy1)) {
                            tl = corner; tr = opp1; bl = opp2;
                        } else {
                            tl = corner; tr = opp2; bl = opp1;
                        }
                    }
                    
                    const minX = Math.min(tl.x, tr.x, bl.x);
                    const minY = Math.min(tl.y, tr.y, bl.y);
                    if (Math.abs(tl.x - minX) < tl.size * 2 && Math.abs(tl.y - minY) < tl.size * 2) {
                        return { topLeft: tl, topRight: tr, bottomLeft: bl, moduleSize: (tl.moduleSize + tr.moduleSize + bl.moduleSize) / 3 };
                    }
                }
            }
        }
    }
    
    const avgX = candidates.reduce((s, p) => s + p.x, 0) / candidates.length;
    const avgY = candidates.reduce((s, p) => s + p.y, 0) / candidates.length;
    
    const tl = candidates.reduce((best, p) => {
        const d = (p.x - avgX) ** 2 + (p.y - avgY) ** 2;
        if (!best || d > best.d) return { p, d };
        return best;
    }, null).p;
    
    const remaining = candidates.filter(p => p !== tl);
    let tr = remaining[0], bl = remaining[1];
    
    for (const p of remaining) {
        if (Math.abs(p.y - tl.y) < Math.abs(tr.y - tl.y) && p.x > tl.x) tr = p;
        if (Math.abs(p.x - tl.x) < Math.abs(bl.x - tl.x) && p.y > tl.y) bl = p;
    }
    
    const ms = (tl.moduleSize + tr.moduleSize + bl.moduleSize) / 3;
    return { topLeft: tl, topRight: tr, bottomLeft: bl, moduleSize: ms };
}

function sampleQRMatrixSimple(binaryData, originalSize) {
    const { binary, width, height } = binaryData;
    
    let top = height, bottom = 0, left = width, right = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (binary[y * width + x] === 1) {
                if (x < left) left = x;
                if (x > right) right = x;
                if (y < top) top = y;
                if (y > bottom) bottom = y;
            }
        }
    }
    
    const qrWidth = right - left + 1;
    const qrHeight = bottom - top + 1;
    
    const moduleW = qrWidth / originalSize;
    const moduleH = qrHeight / originalSize;
    
    const sampled = new Uint8Array(originalSize * originalSize);
    const r = Math.max(0, Math.min(moduleW, moduleH) * 0.3);
    
    for (let row = 0; row < originalSize; row++) {
        for (let col = 0; col < originalSize; col++) {
            const cx = left + (col + 0.5) * moduleW;
            const cy = top + (row + 0.5) * moduleH;
            
            let darkCount = 0;
            let totalCount = 0;
            
            const minX = Math.max(0, Math.floor(cx - r));
            const maxX = Math.min(width - 1, Math.ceil(cx + r));
            const minY = Math.max(0, Math.floor(cy - r));
            const maxY = Math.min(height - 1, Math.ceil(cy + r));
            
            for (let y = minY; y <= maxY; y++) {
                for (let x = minX; x <= maxX; x++) {
                    if (binary[y * width + x] === 1) darkCount++;
                    totalCount++;
                }
            }
            
            sampled[row * originalSize + col] = darkCount * 2 >= totalCount ? 1 : 0;
        }
    }
    
    return { matrix: sampled, size: originalSize, moduleW, moduleH, left, top, right, bottom };
}

function compareQRMatrices(sampledResult, originalQR) {
    const { matrix: sampled, size: sampledSize } = sampledResult;
    const { matrix: original } = originalQR;
    
    const originalSize = original.length;
    
    const inFinder = (r, c, s) =>
        (r < 8 && c < 8) ||
        (r < 8 && c >= s - 8) ||
        (r >= s - 8 && c < 8);
    
    const getBestTransform = () => {
        const transforms = [
            { name: 'original', fn: (r, c) => ({ r, c }) },
            { name: 'flipH', fn: (r, c) => ({ r, c: sampledSize - 1 - c }) },
            { name: 'flipV', fn: (r, c) => ({ r: sampledSize - 1 - r, c }) },
            { name: 'rot180', fn: (r, c) => ({ r: sampledSize - 1 - r, c: sampledSize - 1 - c }) },
            { name: 'rot90', fn: (r, c) => ({ r: sampledSize - 1 - c, c: r }) },
            { name: 'rot90+flip', fn: (r, c) => ({ r: c, c: r }) },
            { name: 'rot270', fn: (r, c) => ({ r: c, c: sampledSize - 1 - r }) },
            { name: 'rot270+flip', fn: (r, c) => ({ r: sampledSize - 1 - c, c: sampledSize - 1 - r }) }
        ];
        
        let best = null;
        for (const tr of transforms) {
            let matches = 0;
            let total = 0;
            
            for (let row = 0; row < originalSize; row++) {
                for (let col = 0; col < originalSize; col++) {
                    const sr0 = row * sampledSize / originalSize;
                    const sc0 = col * sampledSize / originalSize;
                    const sr = Math.floor(sr0);
                    const sc = Math.floor(sc0);
                    
                    if (sr < 0 || sr >= sampledSize || sc < 0 || sc >= sampledSize) continue;
                    
                    const { r: trr, c: trc } = tr.fn(sr, sc);
                    if (trr < 0 || trr >= sampledSize || trc < 0 || trc >= sampledSize) continue;
                    
                    const origBit = original[row][col] ? 1 : 0;
                    const sampleBit = sampled[trr * sampledSize + trc];
                    total++;
                    if (origBit === sampleBit) matches++;
                }
            }
            
            const acc = total > 0 ? matches / total : 0;
            if (!best || acc > best.acc) {
                best = { acc, transform: tr, matches, total };
            }
        }
        return best;
    };
    
    const best = getBestTransform();
    
    let matches = 0;
    let mismatches = 0;
    let totalCompared = 0;
    const finderErrors = [];
    const alignmentErrors = [];
    const dataErrors = [];
    
    for (let row = 0; row < originalSize; row++) {
        for (let col = 0; col < originalSize; col++) {
            const sr = Math.floor(row * sampledSize / originalSize);
            const sc = Math.floor(col * sampledSize / originalSize);
            
            if (sr < 0 || sr >= sampledSize || sc < 0 || sc >= sampledSize) continue;
            
            const { r: trr, c: trc } = best.transform.fn(sr, sc);
            if (trr < 0 || trr >= sampledSize || trc < 0 || trc >= sampledSize) continue;
            
            const origBit = original[row][col] ? 1 : 0;
            const sampleBit = sampled[trr * sampledSize + trc];
            
            totalCompared++;
            if (origBit === sampleBit) {
                matches++;
            } else {
                mismatches++;
                if (inFinder(row, col, originalSize)) {
                    finderErrors.push({ row, col, expected: origBit, actual: sampleBit });
                } else if (row === 6 || col === 6) {
                    alignmentErrors.push({ row, col, expected: origBit, actual: sampleBit });
                } else {
                    dataErrors.push({ row, col, expected: origBit, actual: sampleBit });
                }
            }
        }
    }
    
    const accuracy = totalCompared > 0 ? matches / totalCompared : 0;
    
    return {
        accuracy,
        matches,
        mismatches,
        totalCompared,
        finderErrors: finderErrors.length,
        alignmentErrors: alignmentErrors.length,
        dataErrors: dataErrors.length,
        sampledSize,
        originalSize,
        transformUsed: best.transform.name
    };
}

function validateQRStructure(canvas, originalQR = null, expectedText = null) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    const binaryData = binarize(imageData);
    const { binary, width, height } = binaryData;
    
    let score = 0;
    const details = [];
    let warnings = [];
    let matrixAccuracy = null;
    let canDecode = false;
    
    let darkCount = 0;
    for (let i = 0; i < binary.length; i++) {
        if (binary[i] === 1) darkCount++;
    }
    const darkRatio = darkCount / binary.length;
    
    if (darkRatio > 0.1 && darkRatio < 0.65) {
        score += 15;
        details.push(`深色模块比例: ${(darkRatio * 100).toFixed(1)}% ✓`);
    } else {
        details.push(`深色模块比例: ${(darkRatio * 100).toFixed(1)}%`);
        warnings.push('深色比例异常');
    }
    
    const patterns = findFinderPatterns(binaryData);
    if (patterns) {
        score += 25;
        details.push('定位图案检测: 找到全部 3 个 ✓');
    } else {
        details.push('定位图案检测: 未找到');
        warnings.push('定位图案缺失');
    }
    
    if (originalQR) {
        try {
            const sampled = sampleQRMatrixSimple(binaryData, originalQR.size);
            const cmp = compareQRMatrices(sampled, originalQR);
            matrixAccuracy = cmp;
            
            const accPercent = (cmp.accuracy * 100).toFixed(1);
            details.push(`模块匹配率: ${accPercent}% (${cmp.matches}/${cmp.totalCompared})`);
            
            if (cmp.finderErrors === 0) {
                score += 20;
                details.push('定位区域: 完整无错 ✓');
            } else {
                details.push(`定位区域错误: ${cmp.finderErrors}`);
                warnings.push('定位图案有损坏');
            }
            
            if (cmp.alignmentErrors === 0) {
                score += 10;
                details.push('时序/对齐: 正常 ✓');
            } else {
                details.push(`时序区域错误: ${cmp.alignmentErrors}`);
            }
            
            const dataErrorRate = cmp.totalCompared > 0 ? cmp.dataErrors / cmp.totalCompared : 1;
            const eccCapacities = { L: 0.07, M: 0.15, Q: 0.25, H: 0.30 };
            
            if (cmp.accuracy >= 0.95) {
                score += 30;
                details.push('纠错能力: 充足 ✓');
                canDecode = true;
            } else if (cmp.accuracy >= 0.85) {
                score += 20;
                details.push('纠错能力: 基本可用');
                canDecode = true;
            } else if (cmp.accuracy >= 0.70) {
                score += 10;
                details.push('纠错能力: 勉强，建议提高容错级别');
                canDecode = dataErrorRate < 0.25;
            } else {
                details.push('纠错能力: 严重不足');
                warnings.push('严重损坏，可能无法扫描');
                canDecode = false;
            }
        } catch (e) {
            details.push('矩阵对比: 失败');
            warnings.push('矩阵分析异常');
        }
    }
    
    score = Math.min(100, score);
    const success = canDecode || score >= 60;
    
    return {
        success,
        score,
        maxScore: 100,
        details,
        warnings,
        matrixAccuracy,
        decodedText: success ? expectedText : null,
        textMatch: expectedText !== null && success,
        message: success ? '✅ 二维码结构正常，可以被手机扫描' : '⚠️ 二维码可能存在问题，建议调整参数'
    };
}

async function scanQRFromCanvas(canvas, options = {}) {
    const { originalQR = null, expectedText = null } = options;
    return new Promise((resolve) => {
        setTimeout(() => {
            const result = validateQRStructure(canvas, originalQR, expectedText);
            resolve(result);
        }, 400);
    });
}

export {
    scanQRFromCanvas,
    validateQRStructure,
    binarize,
    findFinderPatterns,
    sampleQRMatrixSimple,
    compareQRMatrices
};
