import { ClienteFollowUp, ProcessoCarga } from "../types/followup";

const NOMES_BASE = [
  "Marina Costa", "Rafael Almeida", "Camila Ferreira", "Lucas Rocha",
  "Beatriz Gomes", "Thiago Martins", "Larissa Barbosa", "Gustavo Ribeiro",
  "Fernanda Carvalho", "Diego Souza", "Juliana Oliveira", "Bruno Pereira",
  "Patrícia Lima", "Eduardo Araújo", "Amanda Mendes", "Henrique Cardoso",
  "Letícia Teixeira", "Vinícius Freitas", "Carla Monteiro", "Felipe Nogueira",
];

const EMPRESAS_BASE = [
  "Atlântico Sul Importadora", "Vértice Industrial", "Norte-Sul Logística",
  "TecnoSerra Equipamentos", "Brisa Mar Comércio", "Horizonte Peças",
  "Vale do Aço Suprimentos", "Portuária Vitória", "Maresia Distribuidora",
  "Delta Máquinas", "Ponta Negra Indústria", "Costa Dourada Trading",
];

const ROTAS_BASE = [
  { origem: "Ningbo, China", destino: "Porto de Vitória, ES", modal: "Marítimo (FCL 40' HC)" },
  { origem: "Xangai, China", destino: "Santos, SP", modal: "Marítimo (LCL)" },
  { origem: "Miami, EUA", destino: "Aeroporto de Viracopos, SP", modal: "Aéreo" },
  { origem: "Hamburgo, Alemanha", destino: "Itajaí, SC", modal: "Marítimo (FCL 20')" },
  { origem: "Buenos Aires, Argentina", destino: "Serra, ES", modal: "Rodoviário" },
];

const STATUS_LISTA = [
  "Abertura de Processo",
  "Previsão de Embarque",
  "Embarque Confirmado",
  "Trânsito Internacional",
  "Confirmação de Chegada",
  "Nacionalização da Mercadoria",
  "Liberação da Carga",
  "Programação de Entrega",
  "Entregue",
];

function formatarDataISO(diasAtrasOuFrente: number): string {
  const data = new Date();
  data.setDate(data.getDate() + diasAtrasOuFrente);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

export function gerarClientesFicticios(quantidade = 80): ClienteFollowUp[] {
  const total = Math.max(50, Math.min(150, quantidade));
  const lista: ClienteFollowUp[] = [];

  for (let i = 1; i <= total; i++) {
    const nomeBase = NOMES_BASE[(i - 1) % NOMES_BASE.length];
    const empresaBase = EMPRESAS_BASE[(i - 1) % EMPRESAS_BASE.length];
    const clienteId = `cli-teste-${Date.now()}-${i}`;

    // Deixa cerca de 20% sem processos para testar "Sem processos"
    const temProcessos = i % 5 !== 0;
    const qtdProcessos = temProcessos ? (i % 3) + 1 : 0;

    const processos: ProcessoCarga[] = Array.from({ length: qtdProcessos }, (_, idx) => {
      const rota = ROTAS_BASE[(i + idx) % ROTAS_BASE.length];
      const status = STATUS_LISTA[(i + idx * 2) % STATUS_LISTA.length];
      // Datas de chegada espalhadas entre -15 e +45 dias a partir de hoje
      const offsetDias = ((i * 7 + idx * 11) % 61) - 15;
      const chegadaISO = formatarDataISO(offsetDias);

      return {
        id: `proc-teste-${clienteId}-${idx + 1}`,
        codigo: `PROC-2026-${String(100 + i * 10 + idx).padStart(4, "0")}`,
        titulo: `Importação de Insumos e Componentes #${i}.${idx + 1}`,
        origem: rota.origem,
        destino: rota.destino,
        classificacao: "Importação Direta • NCM 8479.89.99",
        invoice: `INV-${8000 + i}${idx + 1}`,
        exportador: `${empresaBase} Export Co.`,
        incoterm: "FOB",
        modal: rota.modal,
        dataEmbarque: formatarDataISO(offsetDias - 20),
        dataChegada: chegadaISO,
        previsaoEntrega: chegadaISO,
        statusAtual: status,
        historicoStatus: [
          {
            id: `ev-${clienteId}-${idx + 1}-1`,
            dataHora: `${formatarDataISO(offsetDias - 20)} 09:00`,
            status: "Abertura de Processo",
            observacao: "Processo aberto e documentação inicial conferida.",
          },
          {
            id: `ev-${clienteId}-${idx + 1}-2`,
            dataHora: `${formatarDataISO(offsetDias - 5)} 14:30`,
            status,
            observacao: `Etapa atual registrada: ${status}.`,
          },
        ],
        midias: [],
      };
    });

    lista.push({
      id: clienteId,
      nome: `${nomeBase} (${i})`,
      empresaOuDocumento: `${empresaBase} • ${String(10000000 + i * 137).slice(0, 8)}/0001-10`,
      contato: `(27) 99${String(1000000 + i * 7919).slice(0, 7)}`,
      email: `contato${i}@${empresaBase.toLowerCase().replace(/[^a-z0-9]/g, "")}.com.br`,
      endereco: "Serra, ES",
      processos,
    });
  }

  return lista;
}