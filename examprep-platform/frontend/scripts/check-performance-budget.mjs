import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_PATH = path.join(__dirname, '../.next/static/chunks');

const BUDGET = {
    initialChunk: 200 * 1024, // 200KB
    totalStatic: 1000 * 1024, // 1MB total static JS (generous but keeps us honest)
};

function getDirSize(dirPath) {
    let size = 0;
    const files = fs.readdirSync(dirPath);

    for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stats = fs.statSync(filePath);

        if (stats.isFile()) {
            size += stats.size;
        } else if (stats.isDirectory()) {
            size += getDirSize(filePath);
        }
    }
    return size;
}

console.log("--- Performance Budget Check ---");

if (!fs.existsSync(BUILD_PATH)) {
    console.error("No build detected. Run 'npm run build' first.");
    process.exit(1);
}

// Check main chunks (usually starts with main-, framework-, webpack-, polyfills-)
const mainChunks = fs.readdirSync(BUILD_PATH).filter(f =>
    f.startsWith('main-') ||
    f.startsWith('framework-') ||
    f.startsWith('webpack-') ||
    f.startsWith('polyfills-')
);

let initialSize = 0;
mainChunks.forEach(file => {
    const size = fs.statSync(path.join(BUILD_PATH, file)).size;
    initialSize += size;
    console.log(`Initial Chunk: ${file} - ${(size / 1024).toFixed(2)} KB`);
});

const totalSize = getDirSize(BUILD_PATH);

console.log("--------------------------------");
console.log(`Total Initial Bundle: ${(initialSize / 1024).toFixed(2)} KB / ${(BUDGET.initialChunk / 1024)} KB`);
console.log(`Total Static JS: ${(totalSize / 1024).toFixed(2)} KB / ${(BUDGET.totalStatic / 1024)} KB`);
console.log("--------------------------------");

if (initialSize > BUDGET.initialChunk) {
    console.error("❌ FAILED: Initial bundle budget exceeded!");
    process.exit(1);
}

if (totalSize > BUDGET.totalStatic) {
    console.warn("⚠️ WARNING: Total static JS is getting large.");
}

console.log("✅ SUCCESS: Performance budget within limits.");
