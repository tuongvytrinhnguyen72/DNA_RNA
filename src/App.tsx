import { useCallback, useState } from 'react';
import { BookOpen, Grid3X3 } from 'lucide-react';
import { CodonTableModal } from './components/CodonTableModal';
import { ControlDock } from './components/ControlDock';
import { InfoPanel } from './components/InfoPanel';
import { HoverTarget, LabViewport } from './components/LabViewport';
import {
  ModelKind,
  PART_DETAILS,
  PartId,
  RNA_CODONS,
  RotationSpeedLevel,
} from './data/molecularData';

export default function App() {
  const [activeModel, setActiveModel] = useState<ModelKind>('lab');
  const [selectedPart, setSelectedPart] = useState<PartId | null>(null);
  const [selectedCodonIndex, setSelectedCodonIndex] = useState<number | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState<RotationSpeedLevel>('slow');
  const [showCodons, setShowCodons] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [codonTableOpen, setCodonTableOpen] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget | null>(null);

  const handleSelectModel = useCallback((model: ModelKind) => {
    setActiveModel(model);
    if (model !== 'rna') {
      setSelectedCodonIndex(null);
    }
    if (model !== 'lab') {
      setInfoOpen(true);
    }
  }, []);

  const handleSelectPart = useCallback(
    (model: 'rna' | 'dna', partId: PartId | null) => {
      setActiveModel(model);
      setSelectedPart(partId);
      setSelectedCodonIndex(null);
      setInfoOpen(true);
    },
    [],
  );

  const handleSelectCodon = useCallback((codonIndex: number | null) => {
    setSelectedCodonIndex(codonIndex);
    if (codonIndex !== null) {
      setActiveModel('rna');
      setSelectedPart(null);
      setShowCodons(true);
      setInfoOpen(true);
    }
  }, []);

  const handleToggleCodons = useCallback(() => {
    setShowCodons((prev) => {
      const next = !prev;
      if (next && activeModel === 'lab') {
        setActiveModel('rna');
      }
      if (!next) {
        setSelectedCodonIndex(null);
      }
      return next;
    });
  }, [activeModel]);

  const handleResetView = useCallback(() => {
    setResetTrigger((n) => n + 1);
  }, []);

  const handleReturnToLab = useCallback(() => {
    setActiveModel('lab');
    setSelectedPart(null);
    setSelectedCodonIndex(null);
    setResetTrigger((n) => n + 1);
  }, []);

  const hoverLabel = (() => {
    if (!hoverTarget) return null;
    if (hoverTarget.codonIndex !== undefined) {
      const c = RNA_CODONS[hoverTarget.codonIndex];
      if (c) {
        return {
          title: `Bộ ba #${c.index + 1}: ${c.triplet}`,
          subtitle: c.aminoAcid,
          color: c.role === 'start' ? '#10B981' : c.role === 'stop' ? '#F59E0B' : '#38BDF8',
        };
      }
    }
    if (hoverTarget.partId) {
      const info = PART_DETAILS[hoverTarget.partId];
      return {
        title: info.name,
        subtitle: `${hoverTarget.model.toUpperCase()} · Bấm để tra cứu`,
        color: info.colorHex,
      };
    }
    return {
      title: hoverTarget.model === 'rna' ? 'Mô hình RNA (Chuỗi xoắn đơn)' : 'Mô hình DNA (Xoắn kép)',
      subtitle: 'Bấm để phóng to & quan sát 360°',
      color: hoverTarget.model === 'rna' ? '#EC4899' : '#38BDF8',
    };
  })();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Full-Viewport 3D WebGL Scene */}
      <LabViewport
        activeModel={activeModel}
        selectedPart={selectedPart}
        selectedCodonIndex={selectedCodonIndex}
        autoRotate={autoRotate}
        rotationSpeed={rotationSpeed}
        showCodons={showCodons}
        resetTrigger={resetTrigger}
        onSelectModel={handleSelectModel}
        onSelectPart={handleSelectPart}
        onSelectCodon={handleSelectCodon}
        onHoverChange={setHoverTarget}
      />

      {/* OpenLab 3D Top Bar (3-zone contract) */}
      <header className="pointer-events-auto fixed top-0 inset-x-0 z-30 h-13 px-4 sm:px-6 flex items-center justify-between gap-8 bg-slate-950/88 border-b border-white/10">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={handleReturnToLab}
          className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          OpenLab 3D
        </button>

        {/* Zone 2: Concise single-line view & reference navigation */}
        <nav
          aria-label="Chọn mô hình phòng thí nghiệm"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto"
        >
          <button
            type="button"
            onClick={handleReturnToLab}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeModel === 'lab'
                ? 'bg-white/12 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Phòng Lab
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPart(null);
              setSelectedCodonIndex(null);
              handleSelectModel('dna');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeModel === 'dna'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Mô hình DNA
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPart(null);
              handleSelectModel('rna');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeModel === 'rna'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-400/35'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Mô hình RNA
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              infoOpen ? 'text-cyan-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tra cứu</span>
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setCodonTableOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bảng mã 64 Codon</span>
            <span className="sm:hidden">64 Codon</span>
          </button>
        </div>
      </header>

      {/* Lightweight Hover Tooltip */}
      {hoverTarget && hoverLabel && (
        <div
          className="pointer-events-none fixed z-30 px-3 py-2 rounded-lg bg-slate-900/95 border border-white/20 shadow-xl text-xs"
          style={{
            left: Math.min(hoverTarget.screenX + 14, window.innerWidth - 230),
            top: Math.max(hoverTarget.screenY - 52, 60),
          }}
        >
          <div className="flex items-center gap-2 font-semibold text-white">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: hoverLabel.color }}
            />
            <span>{hoverLabel.title}</span>
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5">{hoverLabel.subtitle}</div>
        </div>
      )}

      {/* Right-Side Vietnamese Glassmorphic Reference Card */}
      <InfoPanel
        open={infoOpen}
        activeModel={activeModel}
        selectedPart={selectedPart}
        selectedCodonIndex={selectedCodonIndex}
        onClose={() => setInfoOpen(false)}
        onSelectPart={(pid) => {
          setSelectedCodonIndex(null);
          setSelectedPart(pid);
        }}
        onSelectCodon={handleSelectCodon}
        onOpenCodonTable={() => setCodonTableOpen(true)}
        onFocusModel={(m) => {
          setSelectedPart(null);
          setSelectedCodonIndex(null);
          handleSelectModel(m);
        }}
      />

      {/* Collapsible Bottom Control Dock */}
      <ControlDock
        collapsed={dockCollapsed}
        activeModel={activeModel}
        autoRotate={autoRotate}
        rotationSpeed={rotationSpeed}
        showCodons={showCodons}
        selectedCodonIndex={selectedCodonIndex}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        onToggleAutoRotate={() => setAutoRotate((r) => !r)}
        onChangeSpeed={setRotationSpeed}
        onToggleCodons={handleToggleCodons}
        onSelectCodon={(idx) => handleSelectCodon(idx)}
        onOpenCodonTable={() => setCodonTableOpen(true)}
        onResetView={handleResetView}
        onReturnToLab={handleReturnToLab}
      />

      {/* 64-Codon Genetic Code Modal */}
      <CodonTableModal
        open={codonTableOpen}
        onClose={() => setCodonTableOpen(false)}
        onHighlightCodonOnModel={(idx) => handleSelectCodon(idx)}
      />
    </div>
  );
}
