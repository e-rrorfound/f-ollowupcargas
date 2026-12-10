import { ClienteFollowUp, ConfigEmpresa } from "../types/followup";

export const configEmpresaInicial: ConfigEmpresa = {
  nomeEmpresa: "Kinetra Logística & Follow-up",
  subtitulo: "Relatório Operacional e Comprovante de Status",
  logoUrl: "/logo-empresa.png",
  corDestaque: "#1d4ed8",
};

export const clientesIniciais: ClienteFollowUp[] = [
  {
    id: "cli-1",
    nome: "João Silva",
    empresaOuDocumento: "Silva Indústria e Comércio • CNPJ 12.345.678/0001-90",
    contato: "(27) 99999-1111",
    email: "operacional@silvaindustria.com.br",
    endereco: "Av. Central, 450 - Serra, ES",
    processos: [
      {
        id: "proc-x",
        codigo: "PROC-101",
        titulo: "Processo X — Equipamentos e Insumos",
        origem: "Serra, ES",
        destino: "Vitória, ES",
        previsaoEntrega: "2026-12-12",
        statusAtual: "Em trânsito",
        historicoStatus: [
          {
            id: "ev-1",
            dataHora: "2026-12-10 09:15",
            status: "Coletado",
            observacao: "Carga conferida na origem e acondicionada com proteção.",
          },
          {
            id: "ev-2",
            dataHora: "2026-12-10 14:30",
            status: "Em trânsito",
            observacao: "Veículo saiu para entrega no destino com documentação completa.",
          },
        ],
        midias: [
          {
            id: "mid-1",
            tipo: "imagem",
            nome: "conferencia-carga.jpg",
            url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
            legenda: "Conferência da carga antes do embarque",
            incluirNaImpressao: true,
          },
        ],
      },
      {
        id: "proc-y",
        codigo: "PROC-102",
        titulo: "Processo Y — Lote Complementar",
        origem: "Viana, ES",
        destino: "Cariacica, ES",
        previsaoEntrega: "2026-12-15",
        statusAtual: "Aguardando liberação",
        historicoStatus: [
          {
            id: "ev-3",
            dataHora: "2026-12-10 11:00",
            status: "Aguardando liberação",
            observacao: "Aguardando janela de descarga agendada pelo destinatário.",
          },
        ],
        midias: [],
      },
    ],
  },
];