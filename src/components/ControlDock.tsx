import {
  ChevronDown,
  ChevronUp,
  Grid3X3,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  ModelKind,
  RNA_CODONS,
  RotationSpeedLevel,
} from '../data/molecularData';

interface ControlDockProps {
  collapsed: boolean;
  activeModel: ModelKind;
  autoRotate: boolean;
  rotationSpeed: RotationSpeedLevel;
  showCodons: boolean;
  selectedCodonIndex: number | null;
  onToggleCollapse: () => void;
  onToggleAutoRotate: () => void;
  onChangeSpeed: (speed: RotationSpeedLevel) => void;
  onToggleCodons: () => void;
  onSelectCodon: (idx: number) => void;
  onOpenCodonTable: () => void;
  onResetView: () => void;
  onReturnToLab: () => void;
}

const SPEED_OPTIONS: { value: RotationSpeedLevel; label: string }[] = [
  { value: 'slow', label: 'Chậm' },
  { value: 'medium', label: 'Vừa' },
  { value: 'fast', label: 'Nhanh' },
];

export function ControlDock({
  collapsed,
  activeModel,
  autoRotate,
  rotationSpeed,
  showCodons,
  selectedCodonIndex,
  onToggleCollapse,
  onToggleAutoRotate,
  onChangeSpeed,
  onToggleCodons,
  onSelectCodon,
  onOpenCodonTable,
  onResetView,
  onReturnToLab,
}: ControlDockProps) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96vw]">
      {/* Collapse / Expand toggle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-slate-900/90 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Mở thanh điều khiển</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Thu gọn thanh điều khiển</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div className="pointer-events-auto flex flex-col gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/92 border border-white/15 shadow-2xl">
          {/* Codon Triplet Sequence Strip (shown when Codon grouping is active) */}
          {showCodons && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 pb-2 border-b border-white/10">
              <span className="text-[11px] font-medium text-slate-400 mr-1 whitespace-nowrap">
                Mạch mRNA (5 bộ ba):
              </span>
              {RNA_CODONS.map((c) => {
                const active = selectedCodonIndex === c.index;
                return (
                  <button
                    key={c.triplet}
                    type="button"
                    onClick={() => onSelectCodon(c.index)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'bg-cyan-500/25 border-cyan-400 text-white font-semibold'
                        : 'bg-slate-950/60 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400">{c.index + 1}.</span>
                    <span>{c.triplet}</span>
                    <span className="font-sans text-[11px] text-cyan-300">
                      {c.role === 'start'
                        ? 'Mở đầu'
                        : c.role === 'stop'
                          ? 'Kết thúc'
                          : c.aminoAcid.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onOpenCodonTable}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white/10 hover:bg-white/15 text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>Bảng 64 Codon</span>
              </button>
            </div>
          )}

          {/* Main Dock Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Auto-rotate 360 toggle */}
            <button
              type="button"
              onClick={onToggleAutoRotate}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                autoRotate
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30'
                  : 'bg-slate-950/60 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {autoRotate ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>{autoRotate ? 'Đang tự xoay 360°' : 'Tự xoay 360°'}</span>
            </button>

            {/* Rotation speed segmented control */}
            <div
              role="group"
              aria-label="Tốc độ xoay"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-950/70 border border-white/10"
            >
              <span className="px-2 text-[11px] text-slate-400 whitespace-nowrap">
                Tốc độ
              </span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeSpeed(opt.value)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    rotationSpeed === opt.value
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-white/10 hidden sm:block" />

            {/* Codon Highlight Toggle */}
            <button
              type="button"
              onClick={onToggleCodons}
              aria-pressed={showCodons}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                showCodons
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-950/60 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Đánh dấu bộ ba (Codon)</span>
            </button>

            <div className="h-5 w-px bg-white/10 hidden sm:block" />

            {/* Reset Camera View */}
            <button
              type="button"
              onClick={onResetView}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950/60 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại góc nhìn</span>
            </button>

            {/* Return to Full Lab Bench */}
            {activeModel !== 'lab' && (
              <button
                type="button"
                onClick={onReturnToLab}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Quay lại phòng Lab</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
