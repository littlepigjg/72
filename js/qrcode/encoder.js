const ERROR_CORRECTION_LEVELS = {
    L: 0,
    M: 1,
    Q: 2,
    H: 3
};

const MODE = {
    NUMERIC: 1 << 0,
    ALPHANUMERIC: 1 << 1,
    BYTE: 1 << 2,
    KANJI: 1 << 3
};

const VERSION_ECC_CODEWORDS = [
    null,
    [  7, 10, 13, 17],
    [ 10, 16, 22, 28],
    [ 15, 26, 36, 44],
    [ 20, 36, 52, 64],
    [ 26, 48, 72, 88],
    [ 36, 64, 96,112],
    [ 40, 72,108,130],
    [ 48, 88,132,156],
    [ 60,110,160,192],
    [ 72,130,192,224],
    [ 80,150,224,264],
    [ 96,176,260,308],
    [104,198,288,352],
    [120,216,320,384],
    [132,240,360,432],
    [144,280,408,480],
    [168,308,448,532],
    [180,338,504,588],
    [196,364,546,650],
    [224,416,600,700],
    [224,442,644,750],
    [252,476,690,816],
    [270,504,750,900],
    [300,560,810,960],
    [312,588,870,1050],
    [336,644,952,1110],
    [360,700,1020,1200],
    [390,728,1050,1260],
    [420,784,1140,1350],
    [450,812,1200,1440],
    [468,868,1290,1530],
    [498,908,1350,1620],
    [530,982,1440,1710],
    [570,1030,1530,1800],
    [570,1062,1590,1890],
    [600,1128,1680,1980],
    [630,1192,1770,2100],
    [666,1258,1860,2220],
    [702,1322,1950,2310],
    [720,1386,2040,2430]
];

const VERSION_TOTAL_CODEWORDS = [
    null,
     26,  44,  70, 100, 134,
    172, 196, 242, 292, 346,
    404, 466, 532, 581, 655,
    733, 815, 901, 991,1085,
   1156,1258,1364,1474,1588,
   1706,1828,1921,2051,2185,
   2323,2465,2611,2761,2876,
   3034,3196,3362,3532,3706
];

const VERSION_EC_BLOCKS = [
    null,
    [[1, 7], [1, 10], [1, 13], [1, 17]],
    [[1, 10], [1, 16], [1, 22], [1, 28]],
    [[1, 15], [1, 26], [2, 18], [2, 22]],
    [[1, 20], [2, 18], [2, 26], [4, 16]],
    [[1, 26], [2, 24], [4, 18], [4, 22]],
    [[2, 18], [4, 16], [4, 24], [4, 28]],
    [[2, 20], [4, 18], [6, 18], [5, 26]],
    [[2, 24], [4, 22], [6, 22], [6, 26]],
    [[2, 30], [5, 22], [8, 20], [8, 24]],
    [[2, 36], [5, 26], [8, 24], [8, 28]],
    [[4, 30], [5, 30], [8, 28], [11, 24]],
    [[4, 36], [8, 26], [10, 26], [11, 28]],
    [[4, 40], [9, 28], [12, 26], [16, 22]],
    [[4, 44], [9, 32], [16, 24], [16, 24]],
    [[6, 36], [10, 32], [12, 30], [18, 24]],
    [[6, 40], [10, 36], [17, 28], [16, 30]],
    [[6, 48], [11, 36], [16, 30], [19, 28]],
    [[6, 52], [13, 36], [18, 32], [21, 28]],
    [[7, 48], [14, 40], [21, 30], [25, 28]],
    [[8, 56], [16, 40], [20, 34], [25, 30]],
    [[8, 60], [17, 42], [24, 32], [25, 32]],
    [[9, 64], [17, 46], [23, 36], [34, 26]],
    [[9, 68], [18, 48], [23, 40], [30, 30]],
    [[10, 72], [20, 50], [25, 42], [32, 32]],
    [[12, 68], [21, 50], [27, 42], [35, 34]],
    [[12, 72], [23, 54], [29, 46], [37, 36]],
    [[12, 76], [25, 54], [34, 42], [40, 36]],
    [[13, 76], [26, 56], [34, 46], [42, 40]],
    [[14, 78], [28, 58], [35, 48], [45, 42]],
    [[16, 80], [29, 58], [38, 48], [48, 42]],
    [[17, 84], [31, 60], [40, 50], [51, 44]],
    [[17, 88], [31, 64], [43, 52], [54, 46]],
    [[18, 88], [33, 64], [45, 52], [57, 48]],
    [[20, 92], [35, 68], [47, 54], [60, 50]],
    [[21, 92], [37, 68], [49, 54], [63, 52]],
    [[22, 96], [38, 70], [51, 56], [66, 54]],
    [[24, 96], [40, 72], [53, 58], [70, 54]],
    [[25, 96], [41, 74], [56, 56], [74, 54]],
    [[26, 100], [43, 76], [59, 56], [77, 56]]
];

const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

const ALIGNMENT_PATTERN_POSITIONS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122],
    [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130],
    [6, 30, 56, 82, 108, 134],
    [6, 34, 60, 86, 112, 138],
    [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150],
    [6, 24, 50, 76, 102, 128, 154],
    [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162],
    [6, 26, 54, 82, 110, 138, 166]
];

function getBitLength(version, mode) {
    if (version >= 1 && version < 10) {
        switch (mode) {
            case MODE.NUMERIC: return 10;
            case MODE.ALPHANUMERIC: return 9;
            case MODE.BYTE: return 8;
            case MODE.KANJI: return 8;
        }
    } else if (version < 27) {
        switch (mode) {
            case MODE.NUMERIC: return 12;
            case MODE.ALPHANUMERIC: return 11;
            case MODE.BYTE: return 16;
            case MODE.KANJI: return 10;
        }
    } else if (version < 41) {
        switch (mode)
 {
            case MODE.NUMERIC: return 14;
            case MODE.ALPHANUMERIC: return 13;
            case MODE.BYTE: return 16;
            case MODE.KANJI: return 12;
        }
    }
}

function getTotalCodewords(version) {
    return VERSION_TOTAL_CODEWORDS[version];
}

function getEcCodewords(version, ecLevel) {
    return VERSION_ECC_CODEWORDS[version][ecLevel];
}

function getEcBlocks(version, ecLevel) {
    return VERSION_EC_BLOCKS[version][ecLevel];
}

function getAlignmentPatternPositions(version) {
    return ALIGNMENT_PATTERN_POSITIONS[version];
}

function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    let p = 0;
    for (let i = 0; i < 8; i++) {
        if (b & 1) p ^= a;
        const hiBit = a & 0x80;
        a <<= 1;
        if (hiBit) a ^= 0x1d;
        b >>= 1;
    }
    return p & 0xff;
}

function gfExp(n) {
    let result = 1;
    for (let i = 0; i < n; i++) {
        result = gfMul(result, 2);
    }
    return result;
}

const GF_EXP = new Array(512);
const GF_LOG = new Array(256);

(function initGfTables() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x = gfMul(x, 2);
    }
    for (let i = 255; i < 512; i++) {
        GF_EXP[i] = GF_EXP[i - 255];
    }
})();

function gfMul2(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function getGeneratorPoly(degree) {
    let result = [1];
    for (let i = 0; i < degree; i++) {
        const newPoly = new Array(result.length + 1).fill(0);
        for (let j = 0; j < result.length; j++) {
            newPoly[j] ^= result[j];
            newPoly[j + 1] ^= gfMul2(result[j], GF_EXP[i]);
        }
        result = newPoly;
    }
    return result;
}

function getRemainder(data, generator) {
    const result = data.slice();
    for (let i = 0; i < data.length; i++) {
        const coeff = result[i];
        if (coeff !== 0) {
            for (let j = 0; j < generator.length; j++) {
                result[i + j] ^= gfMul2(generator[j], coeff);
            }
        }
    }
    return result.slice(data.length);
}

function chooseMode(text) {
    let hasNumeric = true;
    let hasAlphanumeric = true;
    
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        if (c >= 0x30 && c <= 0x39) {
        } else if ((c >= 0x41 && c <= 0x5a) || c === 0x20 || c === 0x24 || c === 0x25 || c === 0x2a || c === 0x2b || c === 0x2d || c === 0x2e || c === 0x2f || c === 0x3a) {
            hasNumeric = false;
        } else {
            hasNumeric = false;
            hasAlphanumeric = false;
            break;
        }
    }
    
    if (hasNumeric) return MODE.NUMERIC;
    if (hasAlphanumeric) return MODE.ALPHANUMERIC;
    return MODE.BYTE;
}

function estimateVersion(text, mode, ecLevel) {
    let totalBits = 0;
    for (let version = 1; version <= 40; version++) {
        const dataCapacity = getTotalCodewords(version) - getEcCodewords(version, ecLevel);
        const dataBits = dataCapacity * 8;
        const bitLength = getBitLength(version, mode);
        
        let contentBits;
        if (mode === MODE.NUMERIC) {
            contentBits = Math.ceil(text.length / 3) * 10;
            if (text.length % 3 === 1) contentBits = (text.length - 1) / 3 * 10 + 4;
            if (text.length % 3 === 2) contentBits = (text.length - 2) / 3 * 10 + 7;
        } else if (mode === MODE.ALPHANUMERIC) {
            contentBits = Math.floor(text.length / 2) * 11;
            if (text.length % 2 === 1) contentBits += 6;
        } else {
            const encoder = new TextEncoder();
            const bytes = encoder.encode(text);
            contentBits = bytes.length * 8;
        }
        
        totalBits = 4 + bitLength + contentBits;
        
        if (totalBits <= dataBits) {
            return version;
        }
    }
    throw new Error('Text too long for QR code');
}

function encodeText(text, mode, version) {
    const bits = [];
    
    if (mode === MODE.NUMERIC) {
        for (let i = 0; i < text.length; i += 3) {
            const chunk = text.substring(i, i + 3);
            const num = parseInt(chunk, 10);
            const bitCount = chunk.length === 1 ? 4 : chunk.length === 2 ? 7 : 10;
            for (let j = bitCount - 1; j >= 0; j--) {
                bits.push((num >> j) & 1);
            }
        }
    } else if (mode === MODE.ALPHANUMERIC) {
        const charMap = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
        for (let i = 0; i < text.length; i += 2) {
            if (i + 1 < text.length) {
                const val = charMap.indexOf(text[i]) * 45 + charMap.indexOf(text[i + 1]);
                for (let j = 10; j >= 0; j--) {
                    bits.push((val >> j) & 1);
                }
            } else {
                const val = charMap.indexOf(text[i]);
                for (let j = 5; j >= 0; j--) {
                    bits.push((val >> j) & 1);
                }
            }
        }
    } else {
        const encoder = new TextEncoder();
        const bytes = encoder.encode(text);
        for (let i = 0; i < bytes.length; i++) {
            for (let j = 7; j >= 0; j--) {
                bits.push((bytes[i] >> j) & 1);
            }
        }
    }
    
    return bits;
}

function buildDataCodewords(text, mode, version, ecLevel) {
    const bits = [];
    
    for (let i = 3; i >= 0; i--) {
        bits.push((mode >> i) & 1);
    }
    
    const bitLength = getBitLength(version, mode);
    let charCount;
    if (mode === MODE.BYTE) {
        const encoder = new TextEncoder();
        charCount = encoder.encode(text).length;
    } else {
        charCount = text.length;
    }
    for (let i = bitLength - 1; i >= 0; i--) {
        bits.push((charCount >> i) & 1);
    }
    
    const dataBits = encodeText(text, mode, version);
    bits.push(...dataBits);
    
    const totalDataCodewords = getTotalCodewords(version) - getEcCodewords(version, ecLevel);
    const totalBits = totalDataCodewords * 8;
    
    if (bits.length + 4 <= totalBits) {
        for (let i = 0; i < 4; i++) {
            bits.push(0);
        }
    }
    
    while (bits.length % 8 !== 0) {
        bits.push(0);
    }
    
    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
        let byte = 0;
        for (let j = 0; j < 8; j++) {
            byte = (byte << 1) | bits[i + j];
        }
        codewords.push(byte);
    }
    
    let padByte = 0xec;
    while (codewords.length < totalDataCodewords) {
        codewords.push(padByte);
        padByte = padByte === 0xec ? 0x11 : 0xec;
    }
    
    return codewords;
}

function addErrorCorrection(dataCodewords, ecCodewordsPerBlock, ecBlocks) {
    const [numBlocks, dataCodewordsPerBlock] = ecBlocks;
    const totalDataCodewords = numBlocks * dataCodewordsPerBlock;
    const totalEcCodewords = numBlocks * ecCodewordsPerBlock;
    
    const generator = getGeneratorPoly(ecCodewordsPerBlock);
    
    const dataBlocks = [];
    const ecBlocksResult = [];
    
    let dataIndex = 0;
    for (let i = 0; i < numBlocks; i++) {
        const dataBlock = dataCodewords.slice(dataIndex, dataIndex + dataCodewordsPerBlock);
        dataBlocks.push(dataBlock);
        
        const ecData = dataBlock.concat(new Array(ecCodewordsPerBlock).fill(0));
        const remainder = getRemainder(dataBlock.concat(new Array(ecCodewordsPerBlock).fill(0)), generator);
        ecBlocksResult.push(remainder);
        
        dataIndex += dataCodewordsPerBlock;
    }
    
    const result = [];
    for (let i = 0; i < dataCodewordsPerBlock; i++) {
        for (let j = 0; j < numBlocks; j++) {
            if (i < dataBlocks[j].length) {
                result.push(dataBlocks[j][i]);
            }
        }
    }
    for (let i = 0; i < ecCodewordsPerBlock; i++) {
        for (let j = 0; j < numBlocks; j++) {
            result.push(ecBlocksResult[j][i]);
        }
    }
    
    return result;
}

function createMatrix(version) {
    const size = version * 4 + 17;
    const matrix = [];
    const reserved = [];
    
    for (let i = 0; i < size; i++) {
        matrix.push(new Array(size).fill(null));
        reserved.push(new Array(size).fill(false));
    }
    
    return { matrix, reserved, size };
}

function setFinderPattern(matrix, reserved, row, col) {
    for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
            const rr = row + r;
            const cc = col + c;
            
            if (rr < 0 || rr >= matrix.length || cc < 0 || cc >= matrix[0].length) {
                continue;
            }
            
            const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
            const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
            
            if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
                matrix[rr][cc] = isOuter || isInner;
                reserved[rr][cc] = true;
            } else if (r === -1 || r === 7 || c === -1 || c === 7) {
                if (rr >= 0 && rr < matrix.length && cc >= 0 && cc < matrix[0].length) {
                    matrix[rr][cc] = false;
                    reserved[rr][cc] = true;
                }
            }
        }
    }
}

function setAlignmentPattern(matrix, reserved, centerRow, centerCol) {
    for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
            const rr = centerRow + r;
            const cc = centerCol + c;
            const isOuter = r === -2 || r === 2 || c === -2 || c === 2;
            const isCenter = r === 0 && c === 0;
            matrix[rr][cc] = isOuter || isCenter;
            reserved[rr][cc] = true;
        }
    }
}

function setTimingPatterns(matrix, reserved, size) {
    for (let i = 8; i < size - 8; i++) {
        if (!reserved[6][i]) {
            matrix[6][i] = i % 2 === 0;
            reserved[6][i] = true;
        }
        if (!reserved[i][6]) {
            matrix[i][6] = i % 2 === 0;
            reserved[i][6] = true;
        }
    }
}

function setFormatInfo(matrix, reserved, ecLevel, maskPattern) {
    const size = matrix.length;
    const formatData = (ecLevel << 3) | maskPattern;
    
    let data = formatData;
    for (let i = 0; i < 10; i++) {
        data <<= 1;
        if ((data & 0x400) !== 0) {
            data ^= G15;
        }
    }
    const bits = ((formatData << 10) | data) ^ G15_MASK;
    
    for (let i = 0; i <= 5; i++) {
        matrix[i][8] = (bits >> i) & 1;
        reserved[i][8] = true;
    }
    matrix[7][8] = (bits >> 6) & 1;
    reserved[7][8] = true;
    matrix[8][8] = (bits >> 7) & 1;
    reserved[8][8] = true;
    matrix[8][7] = (bits >> 8) & 1;
    reserved[8][7] = true;
    for (let i = 9; i < 15; i++) {
        matrix[14 - i][8] = (bits >> i) & 1;
        reserved[14 - i][8] = true;
    }
    
    for (let i = 0; i < 8; i++) {
        matrix[8][size - 1 - i] = (bits >> i) & 1;
        reserved[8][size - 1 - i] = true;
    }
    for (let i = 8; i < 15; i++) {
        matrix[size - 15 + i][8] = (bits >> i) & 1;
        reserved[size - 15 + i][8] = true;
    }
    
    matrix[size - 8][8] = true;
    reserved[size - 8][8] = true;
}

function setVersionInfo(matrix, reserved, version) {
    if (version < 7) return;
    
    const size = matrix.length;
    
    let data = version;
    for (let i = 0; i < 6; i++) {
        data <<= 1;
        if ((data & 0x1000) !== 0) {
            data ^= G18;
        }
    }
    const bits = (version << 12) | data;
    
    for (let i = 0; i < 18; i++) {
        const bit = (bits >> i) & 1;
        const row = Math.floor(i / 3);
        const col = i % 3 + size - 8 - 3;
        matrix[row][col] = bit;
        reserved[row][col] = true;
        matrix[col][row] = bit;
        reserved[col][row] = true;
    }
}

function placeData(matrix, reserved, dataCodewords) {
    const size = matrix.length;
    let bitIndex = 0;
    const totalBits = dataCodewords.length * 8;
    
    let goingUp = true;
    for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        
        for (let i = 0; i < size; i++) {
            const row = goingUp ? size - 1 - i : i;
            
            for (let c = 0; c < 2; c++) {
                const cc = col - c;
                if (!reserved[row][cc]) {
                    if (bitIndex < totalBits) {
                        const byteIndex = Math.floor(bitIndex / 8);
                        const bitOffset = 7 - (bitIndex % 8);
                        matrix[row][cc] = (dataCodewords[byteIndex] >> bitOffset) & 1;
                    } else {
                        matrix[row][cc] = false;
                    }
                    bitIndex++;
                }
            }
        }
        
        goingUp = !goingUp;
    }
}

function applyMask(matrix, reserved, maskPattern) {
    const size = matrix.length;
    
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            if (!reserved[row][col]) {
                let mask = false;
                switch (maskPattern) {
                    case 0:
                        mask = (row + col) % 2 === 0;
                        break;
                    case 1:
                        mask = row % 2 === 0;
                        break;
                    case 2:
                        mask = col % 3 === 0;
                        break;
                    case 3:
                        mask = (row + col) % 3 === 0;
                        break;
                    case 4:
                        mask = (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
                        break;
                    case 5:
                        mask = ((row * col) % 2) + ((row * col) % 3) === 0;
                        break;
                    case 6:
                        mask = (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
                        break;
                    case 7:
                        mask = (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
                        break;
                }
                if (mask) {
                    matrix[row][col] = !matrix[row][col];
                }
            }
        }
    }
}

function calculatePenalty(matrix) {
    const size = matrix.length;
    let penalty = 0;
    
    for (let row = 0; row < size; row++) {
        let runLength = 1;
        for (let col = 1; col < size; col++) {
            if (matrix[row][col] === matrix[row][col - 1]) {
                runLength++;
            } else {
                if (runLength >= 5) {
                    penalty += runLength - 3;
                }
                runLength = 1;
            }
        }
        if (runLength >= 5) {
            penalty += runLength - 3;
        }
    }
    
    for (let col = 0; col < size; col++) {
        let runLength = 1;
        for (let row = 1; row < size; row++) {
            if (matrix[row][col] === matrix[row - 1][col]) {
                runLength++;
            } else {
                if (runLength >= 5) {
                    penalty += runLength - 3;
                }
                runLength = 1;
            }
        }
        if (runLength >= 5) {
            penalty += runLength - 3;
        }
    }
    
    for (let row = 0; row < size - 1; row++) {
        for (let col = 0; col < size - 1; col++) {
            const count = matrix[row][col] + matrix[row][col + 1] + matrix[row + 1][col] + matrix[row + 1][col + 1];
            if (count === 0 || count === 4) {
                penalty += 3;
            }
        }
    }
    
    let darkCount = 0;
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            if (matrix[row][col]) darkCount++;
        }
    }
    const percentDark = darkCount / (size * size) * 100;
    const prevMultiple = Math.floor(percentDark / 5) * 5;
    const nextMultiple = prevMultiple + 5;
    penalty += Math.min(Math.abs(prevMultiple - 50) / 5 * 10, Math.abs(nextMultiple - 50) / 5 * 10);
    
    return penalty;
}

function generateQRCode(text, ecLevelStr = 'M') {
    const ecLevel = ERROR_CORRECTION_LEVELS[ecLevelStr];
    const mode = chooseMode(text);
    const version = estimateVersion(text, mode, ecLevel);
    
    const dataCodewords = buildDataCodewords(text, mode, version, ecLevel);
    const ecCodewordsPerBlock = getEcCodewords(version, ecLevel);
    const ecBlocks = getEcBlocks(version, ecLevel);
    const finalCodewords = addErrorCorrection(dataCodewords, ecCodewordsPerBlock, ecBlocks);
    
    let bestMatrix = null;
    let bestPenalty = Infinity;
    let bestMask = 0;
    
    for (let mask = 0; mask < 8; mask++) {
        const { matrix, reserved, size } = createMatrix(version);
        
        setFinderPattern(matrix, reserved, 0, 0);
        setFinderPattern(matrix, reserved, 0, size - 7);
        setFinderPattern(matrix, reserved, size - 7, 0);
        
        const alignmentPositions = getAlignmentPatternPositions(version);
        for (let i = 0; i < alignmentPositions.length; i++) {
            for (let j = 0; j < alignmentPositions.length; j++) {
                const row = alignmentPositions[i];
                const col = alignmentPositions[j];
                
                if ((i === 0 && j === 0) || 
                    (i === 0 && j === alignmentPositions.length - 1) ||
                    (i === alignmentPositions.length - 1 && j === 0)) {
                    continue;
                }
                
                setAlignmentPattern(matrix, reserved, row, col);
            }
        }
        
        setTimingPatterns(matrix, reserved, size);
        
        placeData(matrix, reserved, finalCodewords);
        
        applyMask(matrix, reserved, mask);
        
        setFormatInfo(matrix, reserved, ecLevel, mask);
        setVersionInfo(matrix, reserved, version);
        
        const penalty = calculatePenalty(matrix);
        if (penalty < bestPenalty) {
            bestPenalty = penalty;
            bestMatrix = matrix;
            bestMask = mask;
        }
    }
    
    return {
        matrix: bestMatrix,
        size: bestMatrix.length,
        version,
        ecLevel: ecLevelStr,
        maskPattern: bestMask
    };
}

export { generateQRCode, ERROR_CORRECTION_LEVELS };
