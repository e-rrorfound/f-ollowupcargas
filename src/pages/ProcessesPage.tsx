import React, { useState } from "react";
import {
  MapPin,
  ArrowRight,
  Printer,
  Trash2,
  Send,
  UserPlus,
  Pencil,
  Check,
  X,
  RotateCcw,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import {
  ClienteFollowUp,
  EventoStatus,
  MidiaItem,
  ProcessoCarga,
} from "../types/followup";
import { Topbar } from "../components/Topbar";
import { ProcessForm } from "../components/ProcessForm";
import { MediaManager } from "../components/MediaManager";
import { ClientModal } from "../components/ClientModal";
import { ListaProcessos } from "../components/ListaProcessos";
import { gerarClientesFicticios } from "../utils/gerarClientesTeste";

interface ProcessesPageProps {
  clientes: ClienteFollowUp[];
  onAtualizarClientes: (novosClientes: ClienteFollowUp[]) => void;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
}

const OPCOES_STATUS = [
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

// Inclui o status atual quando ele não está na lista (ex.: "Coletado")
const opcoesCom = (atual: string) =>
  !atual || OPCOES_STATUS.includes(atual)
    ? OPCOES_STATUS
    : [atual, ...OPCOES_STATUS];

type AtalhoChegada =
  | "TODOS"
  | "PROXIMOS_7_DIAS"
  | "PROXIMA_SEMANA"
  | "PROXIMOS_15_DIAS"
  | "PROXIMOS_30_DIAS"
  | "ATRASADOS"
  | "PERSONALIZADO";

const pad = (n: number) => String(n).padStart(2, "0");

function formatarDataISO(data: Date): string {
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(
    data.getDate()
  )}`;
}

function formatarAgora() {
  const agora = new Date();
  return `${formatarDataISO(agora)} ${pad(agora.getHours())}:${pad(
    agora.getMinutes()
  )}`;
}

function adicionarDiasISO(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return formatarDataISO(data);
}

function intervaloProximaSemana() {
  const base = new Date();
  const diaSemana = base.getDay(); // 0 = domingo ... 6 = sábado
  const ateSegunda = diaSemana === 0 ? 1 : 8 - diaSemana;
  return {
    inicio: adicionarDiasISO(ateSegunda),
    fim: adicionarDiasISO(ateSegunda + 6),
  };
}

function extrairDataISO(valor?: string): string | null {
  if (!valor) return null;
  const iso = valor.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const br = valor.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : null;
}

const campo =
  "px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-700";
const botao =
  "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition";
const botaoIcone =
  "p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition";

export function ProcessesPage({
  clientes,
  onAtualizarClientes,
  onAbrirImpressaoProcesso,
}: ProcessesPageProps) {
  const [clienteDestinoId, setClienteDestinoId] = useState(
    clientes[0]?.id || ""
  );
  const [filtroClienteId, setFiltroClienteId] = useState("TODOS");
  const [buscaProcesso, setBuscaProcesso] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [atalhoChegada, setAtalhoChegada] = useState<AtalhoChegada>("TODOS");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [filtroModal, setFiltroModal] = useState("TODOS");
  const [filtroRota, setFiltroRota] = useState("");
  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [painelNovoAberto, setPainelNovoAberto] = useState(false);
  const [painelFiltrosAberto, setPainelFiltrosAberto] = useState(false);
  const [processoAbertoId, setProcessoAbertoId] = useState<string | null>(null);
  const [aba, setAba] = useState<"historico" | "midias">("historico");
  const [editandoProcesso, setEditandoProcesso] = useState(false);
  const [novoStatus, setNovoStatus] = useState<Record<string, string>>({});
  const [obsStatus, setObsStatus] = useState<Record<string, string>>({});
  // Evento em edição (rascunho) e sua versão original
  const [rascunho, setRascunho] = useState<EventoStatus | null>(null);
  const [original, setOriginal] = useState<EventoStatus | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [pilhaDesfazer, setPilhaDesfazer] = useState<
    { descricao: string; snapshot: ClienteFollowUp[] }[]
  >([]);

  const clienteNovo =
    clientes.find((c) => c.id === clienteDestinoId) || clientes[0] || null;

  function fecharEdicaoEvento() {
    setRascunho(null);
    setOriginal(null);
    setConfirmando(false);
  }

  function abrirProcesso(id: string | null) {
    setProcessoAbertoId(id);
    setAba("historico");
    setEditandoProcesso(false);
    fecharEdicaoEvento();
  }

  // Salva um ponto para desfazer e aplica a mudança
  function aplicar(descricao: string, novos: ClienteFollowUp[]) {
    setPilhaDesfazer((prev) => [
      ...prev.slice(-9),
      { descricao, snapshot: clientes },
    ]);
    onAtualizarClientes(novos);
  }

  function atualizarProcesso(
    descricao: string,
    clienteId: string,
    processoId: string,
    mudar: (p: ProcessoCarga) => ProcessoCarga
  ) {
    aplicar(
      descricao,
      clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              processos: c.processos.map((p) =>
                p.id === processoId ? mudar(p) : p
              ),
            }
          : c
      )
    );
  }

  // Troca o histórico e sincroniza o status atual com o último evento
  function comHistorico(
    p: ProcessoCarga,
    historicoStatus: EventoStatus[]
  ): ProcessoCarga {
    const ultimo = historicoStatus[historicoStatus.length - 1];
    return {
      ...p,
      historicoStatus,
      statusAtual: ultimo ? ultimo.status : p.statusAtual,
    };
  }

  function limparStatusEscolhido(processoId: string) {
    setNovoStatus((prev) => ({ ...prev, [processoId]: "" }));
  }

  function handleDesfazer() {
    const ultima = pilhaDesfazer[pilhaDesfazer.length - 1];
    if (!ultima) return;
    onAtualizarClientes(ultima.snapshot);
    setPilhaDesfazer((prev) => prev.slice(0, -1));
    setNovoStatus({});
    fecharEdicaoEvento();
  }

  function handleAdicionarProcesso(novo: ProcessoCarga) {
    if (!clienteNovo) return;
    aplicar(
      `adição do processo ${novo.codigo}`,
      clientes.map((c) =>
        c.id === clienteNovo.id
          ? { ...c, processos: [novo, ...c.processos] }
          : c
      )
    );
    setPainelNovoAberto(false);
  }

  function handleRegistrarStatus(
    e: React.FormEvent,
    clienteId: string,
    processo: ProcessoCarga
  ) {
    e.preventDefault();
    const status = novoStatus[processo.id] || processo.statusAtual;
    const obs = (obsStatus[processo.id] || "").trim();
    if (!obs && status === processo.statusAtual) return;

    atualizarProcesso(
      `registro de status em ${processo.codigo}`,
      clienteId,
      processo.id,
      (p) =>
        comHistorico(p, [
          ...p.historicoStatus,
          {
            id: `ev-${Date.now()}`,
            dataHora: formatarAgora(),
            status,
            observacao: obs || `Status atualizado para "${status}".`,
          },
        ])
    );
    setObsStatus((prev) => ({ ...prev, [processo.id]: "" }));
    limparStatusEscolhido(processo.id);
  }

  const rascunhoValido = Boolean(
    rascunho?.observacao.trim() && rascunho?.dataHora.trim()
  );

  function handleSalvarEvento(clienteId: string, processoId: string) {
    if (!rascunho || !rascunhoValido) return;
    const salvo = {
      ...rascunho,
      observacao: rascunho.observacao.trim(),
      dataHora: rascunho.dataHora.trim(),
    };
    atualizarProcesso("edição de atualização", clienteId, processoId, (p) =>
      comHistorico(
        p,
        p.historicoStatus.map((ev) => (ev.id === salvo.id ? salvo : ev))
      )
    );
    limparStatusEscolhido(processoId);
    fecharEdicaoEvento();
  }

  function handleExcluirEvento(
    clienteId: string,
    processoId: string,
    eventoId: string
  ) {
    if (!window.confirm("Deseja excluir esta atualização do histórico?")) return;
    atualizarProcesso("exclusão de atualização", clienteId, processoId, (p) =>
      comHistorico(
        p,
        p.historicoStatus.filter((ev) => ev.id !== eventoId)
      )
    );
    limparStatusEscolhido(processoId);
    if (rascunho?.id === eventoId) fecharEdicaoEvento();
  }

  function handleExcluirProcesso(clienteId: string, processoId: string) {
    if (!window.confirm("Deseja excluir este processo?")) return;
    aplicar(
      "exclusão de processo",
      clientes.map((c) =>
        c.id === clienteId
          ? { ...c, processos: c.processos.filter((p) => p.id !== processoId) }
          : c
      )
    );
    abrirProcesso(null);
  }

  function handleLimparFiltros() {
    setBuscaProcesso("");
    setFiltroClienteId("TODOS");
    setFiltroStatus("TODOS");
    setAtalhoChegada("TODOS");
    setDataInicio("");
    setDataFim("");
    setFiltroModal("TODOS");
    setFiltroRota("");
  }

  const termo = buscaProcesso.trim().toLowerCase();
  const rota = filtroRota.trim().toLowerCase();
  const hoje = formatarDataISO(new Date());
  const semana = intervaloProximaSemana();

  function bateChegada(p: ProcessoCarga): boolean {
    const iso = extrairDataISO(p.previsaoEntrega || p.dataChegada);
    const entre = (ini: string, fim: string) =>
      !!iso && iso >= ini && iso <= fim;

    switch (atalhoChegada) {
      case "PROXIMOS_7_DIAS":
        return entre(hoje, adicionarDiasISO(7));
      case "PROXIMOS_15_DIAS":
        return entre(hoje, adicionarDiasISO(15));
      case "PROXIMOS_30_DIAS":
        return entre(hoje, adicionarDiasISO(30));
      case "PROXIMA_SEMANA":
        return entre(semana.inicio, semana.fim);
      case "ATRASADOS":
        return !!iso && iso < hoje && p.statusAtual !== "Entregue";
      default:
        if (!dataInicio && !dataFim) return true;
        return entre(dataInicio || "0000-00-00", dataFim || "9999-99-99");
    }
  }

  const todos = clientes.flatMap((c) =>
    c.processos.map((p) => ({ cliente: c, processo: p }))
  );

  const exibidos = todos.filter(({ cliente: c, processo: p }) => {
    if (filtroClienteId !== "TODOS" && c.id !== filtroClienteId) return false;
    if (filtroStatus !== "TODOS" && p.statusAtual !== filtroStatus)
      return false;
    if (
      filtroModal !== "TODOS" &&
      !(p.modal || "").toLowerCase().includes(filtroModal.toLowerCase())
    )
      return false;
    if (rota && !`${p.origem} ${p.destino}`.toLowerCase().includes(rota))
      return false;
    if (!bateChegada(p)) return false;

    return [
      p.codigo,
      p.titulo,
      p.origem,
      p.destino,
      p.invoice,
      p.exportador,
      p.modal,
      c.nome,
      c.empresaOuDocumento,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(termo);
  });

  // Busca em todos, para o detalhe não sumir se o status sair do filtro
  const aberto = todos.find((i) => i.processo.id === processoAbertoId);
  const ultimaAcao = pilhaDesfazer[pilhaDesfazer.length - 1];

  return (
    <div className="space-y-6">
      <Topbar
        titulo="Processos"
        subtitulo="Clique em um processo para ver o histórico, as fotos e os vídeos."
        acaoDireita={
          <div className="flex items-center gap-2 flex-wrap">
            {ultimaAcao && (
              <button
                type="button"
                onClick={handleDesfazer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Desfazer ({ultimaAcao.descricao})
              </button>
            )}
            <button
              type="button"
              onClick={() => setPainelNovoAberto(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
            >
              <Plus className="w-4 h-4" />
              Novo Processo
            </button>
            // Linha para pontoenv privado
              <button
                type="button"
                onClick={() =>
                  aplicar("geração de 80 clientes de teste", [
                    ...clientes,
                    ...gerarClientesFicticios(80),
                  ])
                }
                className={botao}
              >
                Gerar 80 teste
              </button>
            
            <button
              type="button"
              onClick={() => setModalClienteAberto(true)}
              className={botao}
            >
              <UserPlus className="w-4 h-4" />
              Cadastrar Cliente
            </button>
          </div>
        }
      />

      {painelNovoAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setPainelNovoAberto(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">
                Novo Processo de Importação / Carga
              </h2>
              <button
                type="button"
                onClick={() => setPainelNovoAberto(false)}
                className={botaoIcone}
                aria-label="Fechar painel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {clienteNovo ? (
              <>
                <label className="block max-w-md text-xs font-bold text-slate-500">
                  Cliente do novo processo *
                  <select
                    value={clienteNovo.id}
                    onChange={(e) => setClienteDestinoId(e.target.value)}
                    className={`${campo} mt-1 w-full`}
                  >
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome} — {c.empresaOuDocumento}
                      </option>
                    ))}
                  </select>
                </label>
                <ProcessForm onAdicionarProcesso={handleAdicionarProcesso} />
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Cadastre um cliente primeiro para criar processos.
              </p>
            )}
          </div>
        </div>
      )}

      {aberto ? (
        <button
          type="button"
          onClick={() => abrirProcesso(null)}
          className={botao}
        >
          ← Voltar para a lista
        </button>
      ) : (
        <div className="space-y-4">
          <div className="relative flex flex-col sm:flex-row gap-2">
            <input
              type="search"
              aria-label="Buscar processos"
              value={buscaProcesso}
              onChange={(e) => setBuscaProcesso(e.target.value)}
              placeholder="Buscar código, carga, invoice ou cliente..."
              className={`${campo} flex-1`}
            />
            <select
              aria-label="Filtrar por cliente"
              value={filtroClienteId}
              onChange={(e) => setFiltroClienteId(e.target.value)}
              className={campo}
            >
              <option value="TODOS">Todos os clientes</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setPainelFiltrosAberto((v) => !v)}
              className={botao}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filtros
            </button>

            {painelFiltrosAberto && (
              <div className="sm:absolute sm:right-0 sm:top-full sm:mt-2 z-30 w-full sm:w-[540px] bg-white rounded-2xl border border-slate-200 shadow-xl p-4 space-y-3">
                <div className="flex justify-end gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={handleLimparFiltros}
                    className="text-red-600 hover:underline"
                  >
                    Limpar filtros
                  </button>
                  <button
                    type="button"
                    onClick={() => setPainelFiltrosAberto(false)}
                    className="text-slate-500"
                  >
                    Fechar
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={filtroStatus}
                    onChange={(e) => setFiltroStatus(e.target.value)}
                    className={campo}
                  >
                    <option value="TODOS">Status: Todos</option>
                    {OPCOES_STATUS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <select
                    value={atalhoChegada}
                    onChange={(e) =>
                      setAtalhoChegada(e.target.value as AtalhoChegada)
                    }
                    className={campo}
                  >
                    <option value="TODOS">Chegada: Qualquer data</option>
                    <option value="PROXIMOS_7_DIAS">Próximos 7 dias</option>
                    <option value="PROXIMA_SEMANA">Próxima semana</option>
                    <option value="PROXIMOS_15_DIAS">Próximos 15 dias</option>
                    <option value="PROXIMOS_30_DIAS">Próximos 30 dias</option>
                    <option value="ATRASADOS">Atrasados (não entregues)</option>
                    <option value="PERSONALIZADO">Intervalo (De / Até)</option>
                  </select>
                  <select
                    value={filtroModal}
                    onChange={(e) => setFiltroModal(e.target.value)}
                    className={campo}
                  >
                    <option value="TODOS">Modal: Todos</option>
                    <option value="Marítimo">Marítimo</option>
                    <option value="Aéreo">Aéreo</option>
                    <option value="Rodoviário">Rodoviário</option>
                  </select>
                  <input
                    type="text"
                    value={filtroRota}
                    onChange={(e) => setFiltroRota(e.target.value)}
                    placeholder="Origem ou destino..."
                    className={campo}
                  />
                  {(atalhoChegada === "PERSONALIZADO" ||
                    dataInicio ||
                    dataFim) && (
                    <>
                      <label className="text-xs text-slate-500">
                        Chegada de
                        <input
                          type="date"
                          value={dataInicio}
                          onChange={(e) => setDataInicio(e.target.value)}
                          className={`${campo} w-full`}
                        />
                      </label>
                      <label className="text-xs text-slate-500">
                        Até
                        <input
                          type="date"
                          value={dataFim}
                          onChange={(e) => setDataFim(e.target.value)}
                          className={`${campo} w-full`}
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-500">
            {exibidos.length} processos
          </p>
          <ListaProcessos itens={exibidos} onAbrir={abrirProcesso} />
        </div>
      )}

      {aberto &&
        [aberto].map(({ cliente, processo }) => (
          <div
            key={processo.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#4D4F50]">
                  Cliente: {cliente.nome}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {processo.codigo}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {processo.titulo}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white">
                    {processo.statusAtual}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{processo.origem}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span>{processo.destino}</span>
                  {processo.previsaoEntrega && (
                    <span className="text-slate-400">
                      Previsão: {processo.previsaoEntrega}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setEditandoProcesso((v) => !v)}
                  className={botao}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {editandoProcesso ? "Fechar Edição" : "Editar"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAbrirImpressaoProcesso(cliente.id, processo.id)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  PDF / Imagem
                </button>
                <button
                  type="button"
                  onClick={() => handleExcluirProcesso(cliente.id, processo.id)}
                  className={botaoIcone}
                  aria-label="Excluir processo"
                  title="Excluir processo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {editandoProcesso && (
              <ProcessForm
                processoInicial={processo}
                onSalvarProcesso={(atualizado) => {
                  atualizarProcesso(
                    `edição do processo ${atualizado.codigo}`,
                    cliente.id,
                    atualizado.id,
                    () => atualizado
                  );
                  limparStatusEscolhido(atualizado.id);
                  setEditandoProcesso(false);
                }}
                onCancelar={() => setEditandoProcesso(false)}
              />
            )}

            <div className="flex gap-4 text-sm border-b border-slate-200">
              {(["historico", "midias"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAba(a)}
                  className={`pb-2 ${
                    aba === a
                      ? "font-bold text-red-600 border-b-2 border-red-600"
                      : "text-slate-500"
                  }`}
                >
                  {a === "historico" ? "Histórico" : "Fotos e vídeos"}
                </button>
              ))}
            </div>

            {aba === "historico" && (
              <div className="space-y-3">
                <form
                  onSubmit={(e) =>
                    handleRegistrarStatus(e, cliente.id, processo)
                  }
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <select
                    aria-label="Novo status"
                    value={novoStatus[processo.id] || processo.statusAtual}
                    onChange={(e) =>
                      setNovoStatus((prev) => ({
                        ...prev,
                        [processo.id]: e.target.value,
                      }))
                    }
                    className={campo}
                  >
                    {opcoesCom(processo.statusAtual).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={obsStatus[processo.id] || ""}
                    onChange={(e) =>
                      setObsStatus((prev) => ({
                        ...prev,
                        [processo.id]: e.target.value,
                      }))
                    }
                    placeholder="Descreva a ocorrência ou nova etapa do processo..."
                    className={`${campo} flex-1`}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Registrar
                  </button>
                </form>

                <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-200">
                  {processo.historicoStatus.map((ev) =>
                    rascunho?.id === ev.id ? (
                      <div key={ev.id} className="p-3 space-y-2 text-xs">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            aria-label="Status"
                            value={rascunho.status}
                            onChange={(e) => {
                              setRascunho({
                                ...rascunho,
                                status: e.target.value,
                              });
                              setConfirmando(false);
                            }}
                            className={campo}
                          >
                            {opcoesCom(ev.status).map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <input
                            aria-label="Data e hora"
                            value={rascunho.dataHora}
                            onChange={(e) =>
                              setRascunho({
                                ...rascunho,
                                dataHora: e.target.value,
                              })
                            }
                            className={`${campo} font-mono sm:w-44`}
                          />
                          <input
                            aria-label="Descrição"
                            value={rascunho.observacao}
                            onChange={(e) =>
                              setRascunho({
                                ...rascunho,
                                observacao: e.target.value,
                              })
                            }
                            className={`${campo} flex-1`}
                          />
                        </div>

                        {confirmando && (
                          <div className="bg-amber-50 border border-amber-300 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-amber-900">
                              Você tem certeza dessas alterações nesta
                              atualização?
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSalvarEvento(cliente.id, processo.id)
                                }
                                className="px-2.5 py-1 rounded-md bg-emerald-600 text-white font-bold"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmando(false)}
                                className={botao}
                              >
                                Não
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              setRascunho(original);
                              setConfirmando(false);
                            }}
                            className={botao}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Desfazer
                          </button>
                          <button
                            type="button"
                            onClick={fecharEdicaoEvento}
                            className={botao}
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={!rascunhoValido}
                            onClick={() => setConfirmando(true)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-40"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Salvar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={ev.id}
                        className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-slate-800 mr-2">
                            [{ev.status}]
                          </span>
                          <span className="text-slate-600">
                            {ev.observacao}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[11px] text-slate-400">
                            {ev.dataHora}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setRascunho(ev);
                              setOriginal(ev);
                              setConfirmando(false);
                            }}
                            className={botaoIcone}
                            aria-label="Editar atualização"
                            title="Editar atualização"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleExcluirEvento(
                                cliente.id,
                                processo.id,
                                ev.id
                              )
                            }
                            className={botaoIcone}
                            aria-label="Excluir atualização"
                            title="Excluir atualização"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {aba === "midias" && (
              <MediaManager
                midias={processo.midias}
                onAtualizarMidias={(midias: MidiaItem[]) =>
                  atualizarProcesso(
                    "atualização de mídias",
                    cliente.id,
                    processo.id,
                    (p) => ({ ...p, midias })
                  )
                }
              />
            )}
          </div>
        ))}

      <ClientModal
        aberto={modalClienteAberto}
        onFechar={() => setModalClienteAberto(false)}
        onSalvar={(cliente: ClienteFollowUp) => {
          aplicar("cadastro de cliente", [...clientes, cliente]);
          setClienteDestinoId(cliente.id);
        }}
      />
    </div>
  );
}
