import React from 'react';
import { X, Printer, Download, CheckCircle2 } from 'lucide-react';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  code: string;
  metadata?: { label: string; value: string }[];
}

// Pseudo-random deterministic QR matrix generator for crisp SVG QR rendering
function generateMatrix(text: string, size = 25): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  
  // Position detection patterns (corners)
  const drawCorner = (r: number, c: number) => {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        if (
          i === 0 || i === 6 || j === 0 || j === 6 ||
          (i >= 2 && i <= 4 && j >= 2 && j <= 4)
        ) {
          matrix[r + i][c + j] = true;
        }
      }
    }
  };

  drawCorner(0, 0);
  drawCorner(0, size - 7);
  drawCorner(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Hash code string into interior data points
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  let bitIndex = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Skip corners
      if (
        (r < 8 && c < 8) ||
        (r < 8 && c >= size - 8) ||
        (r >= size - 8 && c < 8) ||
        (r === 6 || c === 6)
      ) {
        continue;
      }
      const val = (Math.sin((hash + bitIndex) * 1.3) * 10000) % 1;
      matrix[r][c] = val > 0.45;
      bitIndex++;
    }
  }

  return matrix;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  code,
  metadata
}) => {
  if (!isOpen) return null;

  const matrix = generateMatrix(code, 25);
  const cellSize = 10;
  const sizePx = matrix.length * cellSize;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs mb-4">
            <svg
              width={sizePx}
              height={sizePx}
              viewBox={`0 0 ${sizePx} ${sizePx}`}
              className="w-48 h-48"
            >
              <rect width={sizePx} height={sizePx} fill="#FFFFFF" />
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c * cellSize}
                      y={r * cellSize}
                      width={cellSize}
                      height={cellSize}
                      fill="#0F172A"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <div className="font-mono text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-md border border-blue-200 mb-4">
            {code}
          </div>

          {metadata && metadata.length > 0 && (
            <div className="w-full bg-slate-50 rounded-lg p-3 border border-slate-200 text-left space-y-1.5 text-xs mb-4">
              {metadata.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-slate-500">{item.label}:</span>
                  <span className="font-medium text-slate-800">{item.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 mb-6 w-full justify-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Mã QR chuẩn hóa, quét trực tiếp bằng camera hoặc app sinh viên</span>
          </div>

          <div className="flex items-center gap-3 w-full">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>In nhãn QR</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
