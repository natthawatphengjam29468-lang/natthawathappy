import type { FirestoreMenuItem, OrderRecord, StoreSettings } from '../services/happyScoopService';
import { buildMenuCsv, buildOrdersCsv, buildOrdersReportHtml } from './exportFiles';
import { buildStandaloneWebsiteHtml, buildWordReportDoc } from './standaloneExports';

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBlob(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    // Local File Header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Store (no compression)
    lv.setUint16(10, 0, true); // mod time
    lv.setUint16(12, 0x5421, true); // mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    // Central Directory Header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Store
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirSize = centralParts.reduce((s, p) => s + p.length, 0);
  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const allParts = [...localParts, ...centralParts, endRecord];
  const totalBytes = allParts.reduce((s, p) => s + p.length, 0);
  const outputBuffer = new ArrayBuffer(totalBytes);
  const output = new Uint8Array(outputBuffer);
  let cursor = 0;
  for (const part of allParts) {
    output.set(part, cursor);
    cursor += part.length;
  }

  return new Blob([output], {
    type: 'application/zip',
  });
}

const RAW_PROJECT_FILES = import.meta.glob<string>(
  [
    '/index.html',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/eslint.config.js',
    '/firebase-blueprint.json',
    '/firebase-applet-config.json',
    '/firestore.rules',
    '/security_spec.md',
    '/src/**/*.ts',
    '/src/**/*.tsx',
    '/src/**/*.css',
  ],
  { query: '?raw', import: 'default', eager: true }
);

export async function downloadAllAsZip(
  menuItems: FirestoreMenuItem[],
  storeSettings: StoreSettings,
  orders: OrderRecord[] = []
): Promise<void> {
  const encoder = new TextEncoder();
  const entries: ZipEntry[] = [];

  // 1. Ready-to-use files folder (Offline website, Word report, CSVs)
  const standaloneHtml = await buildStandaloneWebsiteHtml(menuItems, storeSettings);
  entries.push({
    name: 'happy-scoop-ready/happy-scoop-website.html',
    data: encoder.encode(standaloneHtml),
  });

  const wordDoc = buildWordReportDoc(menuItems, storeSettings, orders);
  entries.push({
    name: 'happy-scoop-ready/happy-scoop-project-report.doc',
    data: encoder.encode(wordDoc),
  });

  entries.push({
    name: 'happy-scoop-ready/happy-scoop-menu.csv',
    data: encoder.encode(buildMenuCsv(menuItems)),
  });

  if (orders.length > 0) {
    entries.push({
      name: 'happy-scoop-ready/happy-scoop-orders.csv',
      data: encoder.encode(buildOrdersCsv(orders)),
    });
    entries.push({
      name: 'happy-scoop-ready/happy-scoop-sales-report.html',
      data: encoder.encode(buildOrdersReportHtml(orders)),
    });
  }

  // 2. Full source-code folder
  for (const [filePath, content] of Object.entries(RAW_PROJECT_FILES)) {
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
    if (typeof content === 'string') {
      entries.push({
        name: `source-code/${cleanPath}`,
        data: encoder.encode(content),
      });
    }
  }

  // Include poster image binary inside source-code/public/assets/aistudio/
  try {
    const imgRes = await fetch('/assets/aistudio/image_c460f0d0.png');
    if (imgRes.ok) {
      const buf = await imgRes.arrayBuffer();
      entries.push({
        name: 'source-code/public/assets/aistudio/image_c460f0d0.png',
        data: new Uint8Array(buf),
      });
    }
  } catch {
    // Skip if offline
  }

  // Readme guide inside ZIP root
  const readmeText = `Happy Scoop Ice Cream — ชุดไฟล์เว็บไซต์และระบบหลังบ้าน
จัดทำโดย: นายนัธวัฒน์ เพ็งแจ่ม เลขที่ 2 ชั้น ม.5/12

โครงสร้างไฟล์ในโฟลเดอร์นี้:
1. happy-scoop-ready/
   - happy-scoop-website.html : เปิดดูหน้าเว็บไซต์ได้ทันทีใน Chrome/Edge (ไม่ต้องติดตั้งโปรแกรม)
   - happy-scoop-project-report.doc : เอกสารสรุปโครงการธุรกิจเปิดใน Microsoft Word
   - happy-scoop-menu.csv : ตารางรายการเมนูและราคาเปิดใน Microsoft Excel

2. source-code/
   - ซอร์สโค้ดโปรเจกต์ React + TypeScript + Firebase Firestore ครบทุกไฟล์
   - วิธีรันซอร์สโค้ด: เปิดโฟลเดอร์ source-code แล้วรันคำสั่ง npm install และ npm run dev
`;
  entries.push({
    name: 'README.txt',
    data: encoder.encode(readmeText),
  });

  const zipBlob = createZipBlob(entries);
  const url = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `happy-scoop-ice-cream-${dateStamp}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
