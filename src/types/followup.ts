export type TipoMidia = "imagem" | "video";

export interface MidiaItem {
  id: string;
  tipo: TipoMidia;
  nome: string;
  url: string; // DataURL, ObjectURL ou link externo
  legenda?: string;
  incluirNaImpressao: boolean; // define se a foto/evidência aparece no PDF/impressão
}

export interface EventoStatus {
  id: string;
  dataHora: string;
  status: string; // Ex.: "Coletado", "Em trânsito", "Aguardando conferência", "Entregue"
  observacao: string;
}

export interface ProcessoCarga {
  id: string;
  codigo: string; // Ex.: "PROC-001"
  titulo: string; // Ex.: "Processo X — Carga Industrial"
  origem: string;
  destino: string;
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