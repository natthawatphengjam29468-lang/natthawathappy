import {
  ORDER_STATUS_LABELS,
  type FirestoreMenuItem,
  type OrderRecord,
} from '../services/happyScoopService';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

function escapeHtml(value: string | number): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildOrdersCsv(orders: OrderRecord[]): string {
  const headers = [
    'เลขออเดอร์',
    'วันที่สั่งซื้อ',
    'ชื่อลูกค้า',
    'อีเมล',
    'เบอร์โทร',
    'จุดรับสินค้า',
    'วิธีชำระเงิน',
    'สถานะ',
    'รายการสินค้า',
    'ค่าสินค้า (บาท)',
    'ค่าจัดส่ง (บาท)',
    'ยอดรวมสุทธิ (บาท)',
    'หมายเหตุร้าน',
  ];

  const rows = orders.map((order) => {
    const itemsText = order.items
      .map((item) => `${item.name} x${item.quantity} (${item.detail})`)
      .join(' | ');

    return [
      order.orderNumber,
      order.createdAt.toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }),
      order.customerName,
      order.customerEmail,
      order.phone,
      order.location,
      order.paymentMethod === 'cod' ? 'เงินสดปลายทาง' : 'พร้อมเพย์',
      ORDER_STATUS_LABELS[order.status],
      itemsText,
      order.subtotal,
      order.deliveryFee,
      order.total,
      order.adminNote || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function downloadOrdersCsv(orders: OrderRecord[]) {
  const csvContent = buildOrdersCsv(orders);
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerFileDownload(`happy-scoop-orders-${dateStamp}.csv`, csvContent, 'text/csv;charset=utf-8;');
}

export function buildMenuCsv(menuItems: FirestoreMenuItem[]): string {
  const headers = [
    'รหัสเมนู',
    'ชื่อภาษาไทย',
    'ชื่อภาษาอังกฤษ',
    'หมวดหมู่',
    'ราคาปกติ (บาท)',
    'ราคาจัมโบ้ (บาท)',
    'คงเหลือ (ถ้วย)',
    'สถานะสต็อก',
    'แสดงหน้าร้าน',
  ];

  const rows = menuItems.map((item) =>
    [
      item.id,
      item.name,
      item.englishName,
      item.categoryLabel,
      item.price,
      item.jumboPrice,
      item.stockCount,
      item.inStock ? 'พร้อมขาย' : 'หมดชั่วคราว',
      item.isPublished ? 'เผยแพร่' : 'ซ่อนอยู่',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function downloadMenuCsv(menuItems: FirestoreMenuItem[]) {
  const csvContent = buildMenuCsv(menuItems);
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerFileDownload(`happy-scoop-menu-${dateStamp}.csv`, csvContent, 'text/csv;charset=utf-8;');
}

export function buildOrdersReportHtml(orders: OrderRecord[]): string {
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const completedCount = orders.filter((o) => o.status === 'completed').length;
  const generatedAt = new Date().toLocaleString('th-TH', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const rowsHtml = orders
    .map((order) => {
      const itemsHtml = order.items
        .map(
          (i) =>
            `<div>${escapeHtml(i.name)} × ${escapeHtml(i.quantity)} <span style="color:#666;">(${escapeHtml(i.detail)})</span></div>`
        )
        .join('');
      return `
        <tr>
          <td><strong>#${escapeHtml(order.orderNumber)}</strong></td>
          <td>${escapeHtml(order.createdAt.toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }))}</td>
          <td>${escapeHtml(order.customerName)}<br/><span style="color:#666;font-size:12px;">${escapeHtml(order.phone)} · ${escapeHtml(order.location)}</span></td>
          <td>${itemsHtml}</td>
          <td>${escapeHtml(ORDER_STATUS_LABELS[order.status])}</td>
          <td style="text-align:right;font-variant-numeric:tabular-nums;"><strong>฿${escapeHtml(order.total)}</strong></td>
        </tr>
      `;
    })
    .join('');

  return `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>รายงานสรุปคำสั่งซื้อ — Happy Scoop Ice Cream</title>
  <style>
    body { font-family: 'Noto Sans Thai', 'Sarabun', sans-serif; color: #2B1B17; margin: 32px; background: #fff; }
    h1 { color: #BE1250; margin: 0 0 4px; font-size: 24px; }
    .meta { color: #574540; font-size: 13px; margin-bottom: 24px; }
    .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .kpi { border: 1px solid #EAE2E6; border-radius: 10px; padding: 14px; background: #FAF8F6; }
    .kpi-label { font-size: 12px; color: #7A6660; }
    .kpi-val { font-size: 20px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border-bottom: 1px solid #EAE2E6; padding: 10px 8px; text-align: left; vertical-align: top; }
    th { background: #FAF8F6; color: #574540; font-weight: 600; }
    @media print { body { margin: 16px; } }
  </style>
</head>
<body>
  <h1>รายงานสรุปคำสั่งซื้อ — Happy Scoop Ice Cream</h1>
  <div class="meta">จัดทำโดย นายนัธวัฒน์ เพ็งแจ่ม เลขที่ 2 ชั้น ม.5/12 · ออกรายงานเมื่อ ${escapeHtml(generatedAt)}</div>
  <div class="kpis">
    <div class="kpi"><div class="kpi-label">ยอดขายรวม (ไม่รวมยกเลิก)</div><div class="kpi-val">฿${escapeHtml(totalRevenue.toLocaleString('th-TH'))}</div></div>
    <div class="kpi"><div class="kpi-label">จำนวนออเดอร์ทั้งหมด</div><div class="kpi-val">${escapeHtml(orders.length)} รายการ</div></div>
    <div class="kpi"><div class="kpi-label">ส่งมอบสำเร็จแล้ว</div><div class="kpi-val">${escapeHtml(completedCount)} รายการ</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>เลขออเดอร์</th>
        <th>วัน-เวลา</th>
        <th>ลูกค้า / จุดรับ</th>
        <th>รายการสินค้า</th>
        <th>สถานะ</th>
        <th style="text-align:right;">ยอดรวม</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || '<tr><td colspan="6" style="text-align:center;padding:24px;color:#7A6660;">ยังไม่มีรายการคำสั่งซื้อ</td></tr>'}
    </tbody>
  </table>
</body>
</html>`;
}

export function downloadOrdersReportHtml(orders: OrderRecord[]) {
  const html = buildOrdersReportHtml(orders);
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerFileDownload(`happy-scoop-report-${dateStamp}.html`, html, 'text/html;charset=utf-8;');
}

export function downloadOrderReceiptHtml(params: {
  orderNumber: string;
  customerName: string;
  phone: string;
  location: string;
  paymentMethod: 'cod' | 'promptpay';
  items: { name: string; detail: string; unitPrice: number; quantity: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}) {
  const itemsHtml = params.items
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong><br/><span style="color:#666;font-size:12px;">${escapeHtml(item.detail)}</span></td>
        <td style="text-align:center;">${escapeHtml(item.quantity)}</td>
        <td style="text-align:right;">฿${escapeHtml(item.unitPrice * item.quantity)}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ใบเสร็จคำสั่งซื้อ #${escapeHtml(params.orderNumber)} — Happy Scoop Ice Cream</title>
  <style>
    body { font-family: 'Noto Sans Thai', 'Sarabun', sans-serif; color: #2B1B17; margin: 32px auto; max-width: 560px; background: #fff; }
    .card { border: 1px solid #EAE2E6; border-radius: 14px; padding: 24px; }
    h1 { color: #BE1250; margin: 0; font-size: 22px; }
    .sub { color: #574540; font-size: 13px; margin: 4px 0 18px; }
    .info { background: #FAF8F6; border: 1px solid #EAE2E6; border-radius: 10px; padding: 12px 14px; font-size: 13px; margin-bottom: 18px; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border-bottom: 1px solid #EAE2E6; padding: 8px 4px; text-align: left; vertical-align: top; }
    .totals { margin-top: 14px; font-size: 14px; line-height: 1.8; }
    .grand { font-size: 18px; font-weight: 700; color: #BE1250; border-top: 1px solid #EAE2E6; padding-top: 8px; margin-top: 6px; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Happy Scoop Ice Cream</h1>
    <div class="sub">ใบยืนยันคำสั่งซื้อ #${escapeHtml(params.orderNumber)} · ความสุข...ที่ละลายในทุกคำ</div>
    <div class="info">
      <div><strong>ชื่อผู้รับ:</strong> ${escapeHtml(params.customerName)}</div>
      <div><strong>เบอร์ติดต่อ:</strong> ${escapeHtml(params.phone)}</div>
      <div><strong>จุดรับ/จัดส่ง:</strong> ${escapeHtml(params.location)}</div>
      <div><strong>วิธีชำระเงิน:</strong> ${params.paymentMethod === 'cod' ? 'ชำระเงินปลายทาง' : 'พร้อมเพย์'}</div>
    </div>
    <table>
      <thead>
        <tr>
          <th>รายการ</th>
          <th style="text-align:center;">จำนวน</th>
          <th style="text-align:right;">ราคา</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>
    <div class="totals">
      <div style="display:flex;justify-content:space-between;"><span>ค่าสินค้า</span><span>฿${escapeHtml(params.subtotal)}</span></div>
      <div style="display:flex;justify-content:space-between;"><span>ค่าจัดส่ง</span><span>${params.deliveryFee === 0 ? 'ฟรี' : `฿${escapeHtml(params.deliveryFee)}`}</span></div>
      <div class="grand"><span>ยอดรวมสุทธิ</span><span>฿${escapeHtml(params.total)}</span></div>
    </div>
  </div>
</body>
</html>`;

  triggerFileDownload(`receipt-${params.orderNumber}.html`, html, 'text/html;charset=utf-8;');
}
