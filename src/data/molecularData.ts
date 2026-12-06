export type ModelKind = 'lab' | 'rna' | 'dna';

export type PartId =
  | 'ribose'
  | 'deoxyribose'
  | 'phosphate'
  | 'adenine'
  | 'uracil'
  | 'thymine'
  | 'guanine'
  | 'cytosine';

export type RotationSpeedLevel = 'slow' | 'medium' | 'fast';

export interface PartInfo {
  id: PartId;
  name: string;
  symbol: string;
  formula?: string;
  colorHex: string;
  modelScope: 'rna' | 'dna' | 'both';
  categoryLabel: string;
  summary: string;
  details: string[];
  note?: string;
}

export interface RnaTypeInfo {
  code: string;
  name: string;
  role: string;
  detail: string;
}

export interface CodonGroup {
  index: number;
  triplet: string;
  bases: ('A' | 'U' | 'G' | 'C')[];
  aminoAcid: string;
  role: 'start' | 'amino' | 'stop';
  note: string;
}

export interface CodonTableEntry {
  codon: string;
  aminoAcid: string;
  shortName: string;
  role?: 'start' | 'stop';
}

export const PART_COLORS: Record<PartId, string> = {
  adenine: '#EF4444',
  uracil: '#EC4899',
  thymine: '#3B82F6',
  guanine: '#22C55E',
  cytosine: '#EAB308',
  ribose: '#06B6D4',
  deoxyribose: '#0EA5E9',
  phosphate: '#F8FAFC',
};

export const PART_DETAILS: Record<PartId, PartInfo> = {
  ribose: {
    id: 'ribose',
    name: 'Đường Ribose',
    symbol: 'C₅H₁₀O₅',
    formula: 'C₅H₁₀O₅',
    colorHex: PART_COLORS.ribose,
    modelScope: 'rna',
    categoryLabel: 'Thành phần khung xương RNA',
    summary:
      'Đường 5 carbon có thêm 1 nguyên tử oxygen so với Deoxyribose, tạo khung xương mạch đơn RNA.',
    details: [
      'Gắn trực tiếp với nhóm Phosphate (-PO₄) ở hai phía để tạo thành mạch khung xương liên tục.',
      'Liên kết với 1 trong 4 loại base nitơ (A, U, G, C) tại vị trí carbon số 1.',
      'Nhóm -OH ở vị trí carbon số 2 giúp phân tử RNA linh hoạt nhưng kém bền vững hơn DNA.',
    ],
  },
  deoxyribose: {
    id: 'deoxyribose',
    name: 'Đường Deoxyribose',
    symbol: 'C₅H₁₀O₄',
    formula: 'C₅H₁₀O₄',
    colorHex: PART_COLORS.deoxyribose,
    modelScope: 'dna',
    categoryLabel: 'Thành phần khung xương DNA',
    summary:
      'Đường 5 carbon ít hơn đường Ribose 1 nguyên tử oxygen, tạo nên hai mạch khung bền vững của DNA.',
    details: [
      'Xen kẽ với nhóm Phosphate (-PO₄) tạo thành hai mạch đơn song song xoắn đều quanh trục.',
      'Giúp phân tử DNA có độ bền hóa học cao, phù hợp vai trò lưu giữ thông tin di truyền lâu dài.',
    ],
  },
  phosphate: {
    id: 'phosphate',
    name: 'Nhóm Phosphate',
    symbol: '-PO₄',
    formula: 'PO₄³⁻',
    colorHex: PART_COLORS.phosphate,
    modelScope: 'both',
    categoryLabel: 'Liên kết khung xương đa phân',
    summary:
      'Liên kết các nucleotide liền kề trên mạch đơn.',
    details: [
      'Tạo cầu nối cộng hóa trị bền vững (liên kết phosphodiester) giữa đường của nucleotide này với đường của nucleotide kế tiếp.',
      'Cùng với đường 5 carbon hợp thành "khung xương" nâng đỡ trình tự các base nitơ.',
    ],
  },
  uracil: {
    id: 'uracil',
    name: 'Uracil (U)',
    symbol: 'U',
    colorHex: PART_COLORS.uracil,
    modelScope: 'rna',
    categoryLabel: 'Base nitơ đặc trưng của RNA',
    summary:
      'Base nitơ đặc trưng chỉ có ở RNA (thay thế cho Thymine ở DNA), liên kết bổ sung với A trong quá trình phiên mã và dịch mã.',
    details: [
      'Khi tổng hợp mRNA từ mạch khuôn DNA (phiên mã), A trên mạch gốc DNA bắt cặp bổ sung với U của môi trường nội bào.',
      'Trong dịch mã tại ribosome, U trên bộ ba đối mã (anticodon) của tRNA bắt cặp bổ sung với A trên codon của mRNA.',
    ],
  },
  adenine: {
    id: 'adenine',
    name: 'Adenine (A)',
    symbol: 'A',
    colorHex: PART_COLORS.adenine,
    modelScope: 'both',
    categoryLabel: 'Base nitơ nhóm Purine',
    summary:
      'Base nitơ cấu tạo nên trình tự mã di truyền; bắt cặp bổ sung với U (ở RNA) hoặc T (ở DNA).',
    details: [
      'Tham gia tạo nên bộ ba mã sao (codon) trên mạch mRNA, tiêu biểu là bộ ba mở đầu AUG.',
      'Trên phân tử DNA xoắn kép, A luôn liên kết với T bằng 2 liên kết hydrogen.',
    ],
  },
  guanine: {
    id: 'guanine',
    name: 'Guanine (G)',
    symbol: 'G',
    colorHex: PART_COLORS.guanine,
    modelScope: 'both',
    categoryLabel: 'Base nitơ nhóm Purine',
    summary:
      'Base nitơ cấu tạo nên trình tự mã di truyền; bắt cặp bổ sung với Cytosine (C) bằng 3 liên kết hydrogen.',
    details: [
      'Có mặt trong nhiều bộ ba mã hóa amino acid quan trọng trên mạch mRNA (như AUG, GCU, GGA, UAG).',
      'Trên DNA, cặp G–C có 3 liên kết hydrogen nên góp phần tăng độ bền nhiệt cho phân tử.',
    ],
  },
  cytosine: {
    id: 'cytosine',
    name: 'Cytosine (C)',
    symbol: 'C',
    colorHex: PART_COLORS.cytosine,
    modelScope: 'both',
    categoryLabel: 'Base nitơ nhóm Pyrimidine',
    summary:
      'Base nitơ cấu tạo nên trình tự mã di truyền, liên kết bổ sung đặc hiệu với Guanine (G).',
    details: [
      'Kết hợp cùng A, U, G tạo thành 64 bộ ba mã di truyền khác nhau trên phân tử mRNA.',
      'Trên mạch kép DNA, C bắt cặp bổ sung với G bằng 3 liên kết hydrogen.',
    ],
    note: 'Ghi chú: SGK Sinh học 9 cũ kí hiệu Cytosine là X (Xitôzin); chương trình GDPT 2018 (KHTN 9) thống nhất kí hiệu quốc tế là C.',
  },
  thymine: {
    id: 'thymine',
    name: 'Thymine (T)',
    symbol: 'T',
    colorHex: PART_COLORS.thymine,
    modelScope: 'dna',
    categoryLabel: 'Base nitơ đặc trưng của DNA',
    summary:
      'Base nitơ chỉ có ở DNA (thay bằng Uracil trong RNA), liên kết bổ sung với Adenine (A) bằng 2 liên kết hydrogen.',
    details: [
      'Nhóm methyl (-CH₃) giúp Thymine ổn định hơn, bảo vệ thông tin di truyền của tế bào.',
      'Trong quá trình phiên mã tạo RNA, vị trí đối diện T trên mạch khuôn DNA sẽ gắn với A của RNA.',
    ],
  },
};

export const RNA_THREE_TYPES: RnaTypeInfo[] = [
  {
    code: 'mRNA',
    name: 'RNA thông tin',
    role: 'Truyền đạt thông tin di truyền từ DNA làm khuôn tổng hợp chuỗi amino acid (protein).',
    detail: 'Cấu tạo 1 mạch thẳng mang trình tự các bộ ba mã sao (codon).',
  },
  {
    code: 'tRNA',
    name: 'RNA vận chuyển',
    role: 'Vận chuyển amino acid tương ứng tới ribosome.',
    detail: 'Có các vùng tự bắt cặp tạo thùy mang bộ ba đối mã (anticodon) đặc hiệu.',
  },
  {
    code: 'rRNA',
    name: 'RNA ribosome',
    role: 'Thành phần cấu tạo nên ribosome — nơi tổng hợp protein.',
    detail: 'Chiếm tỉ lệ lớn nhất trong tế bào, kết hợp với protein tạo nên ribosome.',
  },
];

export const RNA_VS_DNA_COMPARISON = [
  {
    criterion: 'Số mạch',
    rna: '1 mạch đơn',
    dna: '2 mạch xoắn kép',
  },
  {
    criterion: 'Đường cấu tạo',
    rna: 'Ribose (C₅H₁₀O₅)',
    dna: 'Deoxyribose (C₅H₁₀O₄)',
  },
  {
    criterion: 'Base nitơ',
    rna: 'A, U, G, C',
    dna: 'A, T, G, C',
  },
  {
    criterion: 'Kích thước',
    rna: 'Nhỏ hơn (1 gen / đoạn ngắn)',
    dna: 'Rất lớn, khối lượng lớn',
  },
];

// 15 nucleotides forming 5 textbook mRNA codons
export const RNA_SEQUENCE: ('A' | 'U' | 'G' | 'C')[] = [
  'A', 'U', 'G', // Codon 1: AUG (Mở đầu - Met)
  'G', 'C', 'U', // Codon 2: GCU (Alanine - Ala)
  'U', 'A', 'C', // Codon 3: UAC (Tyrosine - Tyr)
  'G', 'G', 'A', // Codon 4: GGA (Glycine - Gly)
  'U', 'A', 'G', // Codon 5: UAG (Kết thúc - Stop)
];

export const RNA_CODONS: CodonGroup[] = [
  {
    index: 0,
    triplet: 'AUG',
    bases: ['A', 'U', 'G'],
    aminoAcid: 'Met (Mở đầu)',
    role: 'start',
    note: 'Bộ ba mở đầu quy định amino acid Methionine, khởi phát dịch mã.',
  },
  {
    index: 1,
    triplet: 'GCU',
    bases: ['G', 'C', 'U'],
    aminoAcid: 'Ala (Alanine)',
    role: 'amino',
    note: 'Mã hóa amino acid Alanine trên chuỗi polypeptide.',
  },
  {
    index: 2,
    triplet: 'UAC',
    bases: ['U', 'A', 'C'],
    aminoAcid: 'Tyr (Tyrosine)',
    role: 'amino',
    note: 'Mã hóa amino acid Tyrosine.',
  },
  {
    index: 3,
    triplet: 'GGA',
    bases: ['G', 'G', 'A'],
    aminoAcid: 'Gly (Glycine)',
    role: 'amino',
    note: 'Mã hóa amino acid Glycine.',
  },
  {
    index: 4,
    triplet: 'UAG',
    bases: ['U', 'A', 'G'],
    aminoAcid: 'Kết thúc (Stop)',
    role: 'stop',
    note: 'Tín hiệu kết thúc tổng hợp chuỗi polypeptide, không mã hóa amino acid.',
  },
];

// Complementary 14 base-pair sequence for the matching DNA model
export const DNA_SEQUENCE_LEFT: ('A' | 'T' | 'G' | 'C')[] = [
  'A', 'T', 'G', 'G', 'C', 'T', 'T', 'A', 'C', 'G', 'G', 'A', 'T', 'A',
];

export const DNA_BASE_COMPLEMENT: Record<'A' | 'T' | 'G' | 'C', 'A' | 'T' | 'G' | 'C'> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
};

export const BASE_TO_PART_ID: Record<'A' | 'U' | 'T' | 'G' | 'C', PartId> = {
  A: 'adenine',
  U: 'uracil',
  T: 'thymine',
  G: 'guanine',
  C: 'cytosine',
};

// Complete 64 mRNA genetic code table (U, C, A, G order)
const BASES_ORDER = ['U', 'C', 'A', 'G'] as const;

const CODON_MAP: Record<string, { aa: string; short: string; role?: 'start' | 'stop' }> = {
  UUU: { aa: 'Phenylalanine', short: 'Phe' },
  UUC: { aa: 'Phenylalanine', short: 'Phe' },
  UUA: { aa: 'Leucine', short: 'Leu' },
  UUG: { aa: 'Leucine', short: 'Leu' },
  UCU: { aa: 'Serine', short: 'Ser' },
  UCC: { aa: 'Serine', short: 'Ser' },
  UCA: { aa: 'Serine', short: 'Ser' },
  UCG: { aa: 'Serine', short: 'Ser' },
  UAU: { aa: 'Tyrosine', short: 'Tyr' },
  UAC: { aa: 'Tyrosine', short: 'Tyr' },
  UAA: { aa: 'Kết thúc', short: 'Stop', role: 'stop' },
  UAG: { aa: 'Kết thúc', short: 'Stop', role: 'stop' },
  UGU: { aa: 'Cysteine', short: 'Cys' },
  UGC: { aa: 'Cysteine', short: 'Cys' },
  UGA: { aa: 'Kết thúc', short: 'Stop', role: 'stop' },
  UGG: { aa: 'Tryptophan', short: 'Trp' },

  CUU: { aa: 'Leucine', short: 'Leu' },
  CUC: { aa: 'Leucine', short: 'Leu' },
  CUA: { aa: 'Leucine', short: 'Leu' },
  CUG: { aa: 'Leucine', short: 'Leu' },
  CCU: { aa: 'Proline', short: 'Pro' },
  CCC: { aa: 'Proline', short: 'Pro' },
  CCA: { aa: 'Proline', short: 'Pro' },
  CCG: { aa: 'Proline', short: 'Pro' },
  CAU: { aa: 'Histidine', short: 'His' },
  CAC: { aa: 'Histidine', short: 'His' },
  CAA: { aa: 'Glutamine', short: 'Gln' },
  CAG: { aa: 'Glutamine', short: 'Gln' },
  CGU: { aa: 'Arginine', short: 'Arg' },
  CGC: { aa: 'Arginine', short: 'Arg' },
  CGA: { aa: 'Arginine', short: 'Arg' },
  CGG: { aa: 'Arginine', short: 'Arg' },

  AUU: { aa: 'Isoleucine', short: 'Ile' },
  AUC: { aa: 'Isoleucine', short: 'Ile' },
  AUA: { aa: 'Isoleucine', short: 'Ile' },
  AUG: { aa: 'Methionine (Mở đầu)', short: 'Met / Mở đầu', role: 'start' },
  ACU: { aa: 'Threonine', short: 'Thr' },
  ACC: { aa: 'Threonine', short: 'Thr' },
  ACA: { aa: 'Threonine', short: 'Thr' },
  ACG: { aa: 'Threonine', short: 'Thr' },
  AAU: { aa: 'Asparagine', short: 'Asn' },
  AAC: { aa: 'Asparagine', short: 'Asn' },
  AAA: { aa: 'Lysine', short: 'Lys' },
  AAG: { aa: 'Lysine', short: 'Lys' },
  AGU: { aa: 'Serine', short: 'Ser' },
  AGC: { aa: 'Serine', short: 'Ser' },
  AGA: { aa: 'Arginine', short: 'Arg' },
  AGG: { aa: 'Arginine', short: 'Arg' },

  GUU: { aa: 'Valine', short: 'Val' },
  GUC: { aa: 'Valine', short: 'Val' },
  GUA: { aa: 'Valine', short: 'Val' },
  GUG: { aa: 'Valine', short: 'Val' },
  GCU: { aa: 'Alanine', short: 'Ala' },
  GCC: { aa: 'Alanine', short: 'Ala' },
  GCA: { aa: 'Alanine', short: 'Ala' },
  GCG: { aa: 'Alanine', short: 'Ala' },
  GAU: { aa: 'Aspartic acid', short: 'Asp' },
  GAC: { aa: 'Aspartic acid', short: 'Asp' },
  GAA: { aa: 'Glutamic acid', short: 'Glu' },
  GAG: { aa: 'Glutamic acid', short: 'Glu' },
  GGU: { aa: 'Glycine', short: 'Gly' },
  GGC: { aa: 'Glycine', short: 'Gly' },
  GGA: { aa: 'Glycine', short: 'Gly' },
  GGG: { aa: 'Glycine', short: 'Gly' },
};

export const CODON_TABLE_64: CodonTableEntry[] = (() => {
  const entries: CodonTableEntry[] = [];
  for (const b1 of BASES_ORDER) {
    for (const b2 of BASES_ORDER) {
      for (const b3 of BASES_ORDER) {
        const codon = `${b1}${b2}${b3}`;
        const info = CODON_MAP[codon];
        entries.push({
          codon,
          aminoAcid: info.aa,
          shortName: info.short,
          role: info.role,
        });
      }
    }
  }
  return entries;
})();
