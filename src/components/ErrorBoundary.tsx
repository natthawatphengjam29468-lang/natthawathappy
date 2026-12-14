import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'ระบบพบข้อผิดพลาดชั่วคราว กรุณาลองโหลดหน้าใหม่อีกครั้ง';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'ไม่มีสิทธิ์เข้าถึงข้อมูลส่วนนี้ กรุณาตรวจสอบบัญชีผู้ใช้งานที่เข้าสู่ระบบ';
      }

      return (
        <div className="min-h-screen bg-[#FAF8F6] text-[#2B1B17] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#EAE2E6] bg-white p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#BE1250]/10 text-[#BE1250] mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-[#2B1B17]">
              ไม่สามารถดำเนินการต่อได้
            </h1>
            <p className="text-sm text-[#574540] leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>โหลดหน้าใหม่</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
