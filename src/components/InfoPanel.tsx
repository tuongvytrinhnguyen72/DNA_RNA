import { ArrowLeft, BookOpen, Dna, Grid3X3, X } from 'lucide-react';
import {
  ModelKind,
  PART_DETAILS,
  PartId,
  RNA_CODONS,
  RNA_THREE_TYPES,
  RNA_VS_DNA_COMPARISON,
} from '../data/molecularData';

interface InfoPanelProps {
  open: boolean;
  activeModel: ModelKind;
  selectedPart: PartId | null;
  selectedCodonIndex: number | null;
  onClose: () => void;
  onSelectPart: (partId: PartId | null) => void;
  onSelectCodon: (codonIndex: number | null) => void;
  onOpenCodonTable: () => void;
  onFocusModel: (model: 'rna' | 'dna') => void;
}

const RNA_QUICK_PARTS: PartId[] = [
  'adenine',
  'uracil',
  'guanine',
  'cytosine',
  'ribose',
  'phosphate',
];

const DNA_QUICK_PARTS: PartId[] = [
  'adenine',
  'thymine',
  'guanine',
  'cytosine',
  'deoxyribose',
  'phosphate',
];

export function InfoPanel({
  open,
  activeModel,
  selectedPart,
  selectedCodonIndex,
  onClose,
  onSelectPart,
  onSelectCodon,
  onOpenCodonTable,
  onFocusModel,
}: InfoPanelProps) {
  if (!open) return null;

  const partInfo = selectedPart ? PART_DETAILS[selectedPart] : null;
  const codonInfo =
    selectedCodonIndex !== null ? RNA_CODONS[selectedCodonIndex] ?? null : null;

  return (
    <aside
      aria-label="Thẻ thông tin tra cứu cấu trúc phân tử"
      className="pointer-events-auto fixed top-16 right-4 z-20 w-[356px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-11.5rem)] flex flex-col rounded-xl bg-slate-900/92 border border-white/15 shadow-2xl text-slate-100"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {partInfo || codonInfo ? (
            <button
              type="button"
              onClick={() => {
                onSelectPart(null);
                onSelectCodon(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Tổng thể</span>
            </button>
          ) : (
            <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
          )}
          <h2 className="text-sm font-semibold text-white truncate">
            {partInfo
              ? partInfo.name
              : codonInfo
                ? `Bộ ba mã sao #${codonInfo.index + 1}: ${codonInfo.triplet}`
                : activeModel === 'dna'
                  ? 'Mô hình DNA (Xoắn kép)'
                  : 'Mô hình RNA (Chuỗi xoắn đơn)'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thẻ thông tin"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="openlab-scroll overflow-y-auto px-4 py-3.5 space-y-4 text-[13px] leading-relaxed">
        {partInfo ? (
          /* Component Detail View */
          <div className="space-y-3.5">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-950/60 border border-white/10">
              <span
                className="w-7 h-7 rounded-md shrink-0 border border-white/25"
                style={{ backgroundColor: partInfo.colorHex }}
              />
              <div className="min-w-0">
                <div className="text-xs text-slate-400">{partInfo.categoryLabel}</div>
                <div className="font-semibold text-white flex items-center gap-2">
                  <span>{partInfo.name}</span>
                  <span className="font-mono text-xs text-cyan-300">
                    {partInfo.symbol}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-slate-100 font-medium">{partInfo.summary}</p>

            <ul className="space-y-2 text-slate-300">
              {partInfo.details.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-semibold mt-0.5">·</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {partInfo.note && (
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/25 text-amber-200 text-xs">
                {partInfo.note}
              </div>
            )}

            <div className="pt-2 border-t border-white/10">
              <div className="text-xs text-slate-400 mb-2">
                Tra cứu nhanh thành phần khác:
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(activeModel === 'dna' ? DNA_QUICK_PARTS : RNA_QUICK_PARTS).map((pid) => {
                  const item = PART_DETAILS[pid];
                  const active = pid === selectedPart;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectPart(pid)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer border ${
                        active
                          ? 'bg-white/15 border-cyan-400/60 text-white'
                          : 'bg-slate-950/40 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : codonInfo ? (
          /* Codon Detail View */
          <div className="space-y-3.5">
            <div className="p-3 rounded-lg bg-slate-950/60 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Bộ ba trên mạch mRNA (vị trí {codonInfo.index + 1}/5)
                </span>
                <span className="font-mono text-base font-bold text-cyan-300">
                  {codonInfo.triplet}
                </span>
              </div>
              <div className="text-sm font-semibold text-white">
                {codonInfo.aminoAcid}
              </div>
              <p className="text-xs text-slate-300">{codonInfo.note}</p>
            </div>

            <div>
              <div className="text-xs text-slate-400 mb-2">
                Các đơn phân tạo nên bộ ba {codonInfo.triplet}:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {codonInfo.bases.map((base, idx) => {
                  const pid: PartId =
                    base === 'A'
                      ? 'adenine'
                      : base === 'U'
                        ? 'uracil'
                        : base === 'G'
                          ? 'guanine'
                          : 'cytosine';
                  const p = PART_DETAILS[pid];
                  return (
                    <button
                      key={`${codonInfo.index}-${idx}`}
                      type="button"
                      onClick={() => {
                        onSelectCodon(null);
                        onSelectPart(pid);
                      }}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg bg-slate-950/50 border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
                    >
                      <span
                        className="w-4 h-4 rounded-sm"
                        style={{ backgroundColor: p.colorHex }}
                      />
                      <span className="font-mono font-bold text-white text-sm">
                        {base}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate w-full text-center">
                        {p.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenCodonTable}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Grid3X3 className="w-4 h-4" />
              <span>Mở Bảng mã di truyền 64 Codon</span>
            </button>
          </div>
        ) : activeModel === 'dna' ? (
          /* DNA Overview */
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-sky-300">
                Cấu trúc không gian DNA (Watson – Crick)
              </div>
              <p className="text-slate-300">
                Phân tử DNA là đại phân tử cấu tạo theo nguyên tắc đa phân, gồm{' '}
                <strong className="text-white">2 mạch polynucleotide</strong> xoắn đều
                quanh trục tưởng tượng, liên kết theo nguyên tắc bổ sung{' '}
                <strong className="text-white">A–T</strong> và{' '}
                <strong className="text-white">G–C</strong>.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-sky-300">
                Thành phần cấu tạo (Bấm trên mô hình 3D)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DNA_QUICK_PARTS.map((pid) => {
                  const item = PART_DETAILS[pid];
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectPart(pid)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-slate-950/50 border border-white/10 hover:border-white/30 text-xs text-slate-200 transition-colors cursor-pointer text-left"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400">Đối chiếu với RNA:</span>
              <button
                type="button"
                onClick={() => onFocusModel('rna')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-pink-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Dna className="w-3.5 h-3.5" />
                <span>Chuyển sang mô hình RNA</span>
              </button>
            </div>
          </div>
        ) : (
          /* RNA Overview (Default when viewing RNA or Lab) */
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-cyan-300">
                Cấu tạo chung (SGK KHTN 9 &amp; Sinh học 9)
              </div>
              <p className="text-slate-200">
                Đại phân tử cấu trúc theo nguyên tắc đa phân, gồm{' '}
                <strong className="text-white">1 mạch đơn</strong> (kích thước và khối
                lượng nhỏ hơn DNA). Đơn phân là 4 loại nucleotide{' '}
                <strong className="text-white">A, U, G, C</strong>.
              </p>
            </div>

            {/* 3 Main Types of RNA */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-cyan-300">
                Phân loại 3 loại RNA chính &amp; chức năng
              </div>
              <div className="space-y-2">
                {RNA_THREE_TYPES.map((t, idx) => (
                  <div
                    key={t.code}
                    className="p-2.5 rounded-lg bg-slate-950/55 border border-white/10 space-y-1"
                  >
                    <div className="flex items-baseline gap-1.5 font-semibold text-white text-xs">
                      <span className="font-mono text-cyan-400">{idx + 1}.</span>
                      <span>
                        {t.code} ({t.name}):
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{t.role}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick RNA vs DNA Comparison Table */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-cyan-300">
                So sánh nhanh RNA và DNA
              </div>
              <div className="overflow-hidden rounded-lg border border-white/10">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 text-slate-300 border-b border-white/10">
                      <th className="py-1.5 px-2.5 font-semibold">Đặc điểm</th>
                      <th className="py-1.5 px-2.5 font-semibold text-pink-300">RNA</th>
                      <th className="py-1.5 px-2.5 font-semibold text-sky-300">DNA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/35">
                    {RNA_VS_DNA_COMPARISON.map((row) => (
                      <tr key={row.criterion}>
                        <td className="py-1.5 px-2.5 text-slate-400 font-medium">
                          {row.criterion}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-100">{row.rna}</td>
                        <td className="py-1.5 px-2.5 text-slate-300">{row.dna}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Clickable Components */}
            <div className="space-y-1.5">
              <div className="text-xs text-slate-400">
                Bấm trực tiếp trên mô hình 3D hoặc chọn bên dưới:
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {RNA_QUICK_PARTS.map((pid) => {
                  const item = PART_DETAILS[pid];
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => {
                        onFocusModel('rna');
                        onSelectPart(pid);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-slate-950/50 border border-white/10 hover:border-white/30 text-xs text-slate-200 transition-colors cursor-pointer text-left"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
