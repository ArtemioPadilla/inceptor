export interface RiskMap {
  levels: { name: string; evidence: string[] }[];
  security: string[];
  drags: Record<string, string[]>;
  paths: { files: string[]; level: number; drags?: string[] }[];
}
export interface Assessment {
  level: number;
  name: string;
  because: string[];
  unmapped: string[];
  evidence: string[];
  drags: Record<string, string[]>;
  security: string[];
}
export function matches(glob: string, file: string): boolean;
export function assess(files: string[], map: RiskMap): Assessment;
