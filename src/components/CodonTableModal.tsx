import { X } from 'lucide-react';
import { CODON_TABLE_64, RNA_CODONS } from '../data/molecularData';

interface CodonTableModalProps {
  open: boolean;
  onClose: () => void;
  onHighlightCodonOnModel: (codonIndex: number) => void;
}

export function CodonTableModal({
  open,
  onClose,
  onHighlightCodonOnModel,
}: CodonTableModalProps) {
  if (!open) return null;

  const modelCodonIndexMap = new Map(
    RNA_CODONS.map((c) => [c.triplet, c.index]),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bảng mã di truyền 64 Codon trên mRNA"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl bg-slate-900 border border-white/15 shadow-2xl text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold text-white">
              Bảng mã di truyền 64 bộ ba (Codon) trên mRNA
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Các bộ ba có khung sáng là 5 bộ ba xuất hiện trên mô hình RNA 3D (AUG – GCU – UAC – GGA – UAG). Bấm vào để xem trực tiếp trên mô hình.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng mã di truyền"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="openlab-scroll overflow-y-auto p-5 space-y-4">
          {/* Quick strip of the 5 codons in our 3D RNA chain */}
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-slate-950/70 border border-white/10">
            <span className="text-xs font-semibold text-slate-300 mr-1">
              Trình tự mạch mRNA 3D:
            </span>
            {RNA_CODONS.map((c) => (
              <button
                key={c.triplet}
                type="button"
                onClick={() => {
                  onHighlightCodonOnModel(c.index);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-mono font-semibold text-cyan-200 transition-colors cursor-pointer"
              >
                <span>{c.index + 1}.</span>
                <span className="text-white">{c.triplet}</span>
                <span className="font-sans text-[11px] text-slate-300">
                  ({c.aminoAcid})
                </span>
              </button>
            ))}
          </div>

          {/* 64 Codon Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CODON_TABLE_64.map((entry) => {
              const modelIdx = modelCodonIndexMap.get(entry.codon);
              const isInModel = modelIdx !== undefined;
              const isStart = entry.role === 'start';
              const isStop = entry.role === 'stop';

              return (
                <button
                  key={entry.codon}
                  type="button"
                  disabled={!isInModel}
                  onClick={() => {
                    if (isInModel) {
                      onHighlightCodonOnModel(modelIdx);
                      onClose();
                    }
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left transition-colors ${
                    isInModel
                      ? 'bg-cyan-500/15 border-cyan-400/60 hover:bg-cyan-500/25 cursor-pointer'
                      : 'bg-slate-950/50 border-white/5 cursor-default'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isStart
                        ? 'text-emerald-400'
                        : isStop
                          ? 'text-amber-400'
                          : 'text-white'
                    }`}
                  >
                    {entry.codon}
                  </span>
                  <span
                    className={`text-xs truncate ${
                      isStart
                        ? 'text-emerald-300 font-semibold'
                        : isStop
                          ? 'text-amber-300 font-semibold'
                          : 'text-slate-300'
                    }`}
                  >
                    {entry.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
