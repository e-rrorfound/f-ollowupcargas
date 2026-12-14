export type TipoMidia = "imagem" | "video";

export interface MidiaItem {
  id: string;
  tipo: TipoMidia;
  nome: string;
  url: string;
  legenda?: string;
  incluirNaImpressao: boolean;
}

export interface EventoStatus {
  id: string;
  dataHora: string;
  status: string;
  observacao: string;
}

export interface ProcessoCarga {
  id: string;
  codigo: string;
  titulo: string;
  origem: string;
  destino: string;
  classificacao?: string;
  invoice?: string;
  exportador?: string;
  incoterm?: string;
  modal?: string;
  dataEmbarque?: string;
  dataChegada?: string;
  videoUrl?: string;
  previsaoEntrega?: string;
  statusAtual: string;
  historicoStatus: EventoStatus[];
  midias: MidiaItem[];
}

export interface ClienteFollowUp {
  id: string;
  nome: string;
  empresaOuDocumento: string;
  contato: string;
  email?: string;
  endereco?: string;
  processos: ProcessoCarga[];
}

export interface ConfigEmpresa {
  nomeEmpresa: string;
  subtitulo: string;
  logoUrl: string;
  corDestaque: string;
}