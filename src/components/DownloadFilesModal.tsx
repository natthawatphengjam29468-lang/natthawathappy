import React, { useState } from 'react';
import {
  Archive,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Loader2,
  X,
} from 'lucide-react';
import type { FirestoreMenuItem, StoreSettings } from '../services/happyScoopService';
import { downloadMenuCsv } from '../utils/exportFiles';
import {
  downloadStandaloneWebsiteHtml,
  downloadWordReportDoc,
} from '../utils/standaloneExports';
import { downloadAllAsZip } from '../utils/zipExporter';

interface DownloadFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItems: FirestoreMenuItem[];
  storeSettings: StoreSettings;
}

export const DownloadFilesModal: React.FC<DownloadFilesModalProps> = ({
  isOpen,
  onClose,
  menuItems,
  storeSettings,
}) => {
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  if (!isOpen) return null;

  const handleDownloadWebsite = async () => {
    setDownloadingHtml(true);
    try {
      await downloadStandaloneWebsiteHtml(menuItems, storeSettings);
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadAllAsZip(menuItems, storeSettings);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B17]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-[#EAE2E6] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#EAE2E6] flex items-center justify-between">
          <div>
            <p className="text-xs text-[#7A6660]">Happy Scoop Ice Cream</p>
            <h2 id="download-modal-title" className="font-display text-lg font-bold text-[#2B1B17]">
              ดาวน์โหลดไฟล์เว็บไซต์และเอกสาร
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-[#EAE2E6] flex items-center justify-center text-[#574540] hover:bg-[#F3EEF0] cursor-pointer"
            aria-label="ปิดหน้าต่างดาวน์โหลดไฟล์"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {/* Primary All-in-One ZIP Download */}
          <div className="rounded-xl border border-[#BE1250]/35 bg-[#BE1250]/5 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Archive className="w-5 h-5 text-[#BE1250] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#2B1B17]">
                    ไฟล์ทั้งหมดรวมเป็นชุดเดียว (.zip)
                  </p>
                  <p className="text-xs text-[#574540] mt-0.5">
                    รวมซอร์สโค้ดโปรเจกต์ทั้งหมด รูปโปสเตอร์ ไฟล์เว็บพกพา (.html) เอกสาร Word (.doc) และไฟล์เมนู (.csv) แตกไฟล์ด้วย WinRAR หรือ Windows ได้ทันที
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={downloadingZip}
                onClick={handleDownloadZip}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {downloadingZip ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4" aria-hidden="true" />
                )}
                <span>ดาวน์โหลด .zip</span>
              </button>
            </div>
            <div className="pt-2 border-t border-[#BE1250]/15 flex items-center justify-between text-xs text-[#574540]">
              <span>ลิงก์ดาวน์โหลดตรงของไฟล์ซอร์สโค้ดโปรเจกต์:</span>
              <a
                href="/happy-scoop-all-files.zip"
                download="happy-scoop-all-files.zip"
                className="font-semibold text-[#BE1250] hover:underline whitespace-nowrap"
              >
                happy-scoop-all-files.zip
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileCode2 className="w-5 h-5 text-[#BE1250] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#2B1B17]">
                  ไฟล์เว็บไซต์ฉบับพกพา (.html)
                </p>
                <p className="text-xs text-[#574540] mt-0.5">
                  รวมหน้าร้าน เมนู รูปโปสเตอร์ ตัวจัดเซ็ตถ้วย และระบบตะกร้าในไฟล์เดียว เปิดใช้งานแบบออฟไลน์ได้ทันที
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={downloadingHtml}
              onClick={handleDownloadWebsite}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-[#2B1B17] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {downloadingHtml ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4 text-[#BE1250]" aria-hidden="true" />
              )}
              <span>ดาวน์โหลด .html</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#0284C7] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#2B1B17]">
                  ไฟล์รายงานสรุปโครงการ Word (.doc)
                </p>
                <p className="text-xs text-[#574540] mt-0.5">
                  เอกสารสรุปธุรกิจ เมนู ราคา และชื่อผู้จัดทำ (นายนัธวัฒน์ เพ็งแจ่ม) เปิดแก้ไขใน Microsoft Word ได้เลย
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadWordReportDoc(menuItems, storeSettings)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-[#2B1B17] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>ดาวน์โหลด .doc</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="w-5 h-5 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#2B1B17]">
                  ไฟล์ตารางเมนูและราคา Excel (.csv)
                </p>
                <p className="text-xs text-[#574540] mt-0.5">
                  ข้อมูลรายการไอศกรีมทุกรสชาติพร้อมราคาปกติและจัมโบ้ รองรับภาษาไทยใน Microsoft Excel
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadMenuCsv(menuItems)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-[#2B1B17] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>ดาวน์โหลด .csv</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
