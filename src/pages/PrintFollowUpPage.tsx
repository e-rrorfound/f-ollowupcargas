import { useEffect, useState } from "react";
import {
  Printer,
  Download,
  Copy,
  Check,
  Image as ImageIcon,
  History,
  Trash2,
  Eye,
  X,
} from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import {
  ClienteFollowUp,
  ConfigEmpresa,
  MidiaItem,
  ProcessoCarga,
} from "../types/followup";
import { FollowUpPrintSheet } from "../components/FollowUpPrintSheet";

interface PrintFollowUpPageProps {
  clientes: ClienteFollowUp[];
  clienteSelecionadoId?: string;
  processoSelecionadoId?: string;
  clienteInicialId?: string;
  processoInicialId?: string;
  onSelecionarCliente?: (id: string) => void;
  onSelecionarProcesso?: (id: string) => void;
  onToggleMidiaImpressao?: (midiaId: string) => void;
  onToggleImpressaoMidia?: (
    clienteId: string,
    processoId: string,
    midiaId: string
  ) => void;
  onAtualizarMidiasProcesso?: (
    clienteId: string,
    processoId: string,
    novasMidias: MidiaItem[]
  ) => void;
  configEmpresa: ConfigEmpresa;
  onAtualizarConfigEmpresa?: React.Dispatch<React.SetStateAction<ConfigEmpresa>>;
}

interface SnapshotImpressao {
  cliente: ClienteFollowUp;
  processo: ProcessoCarga;
  fotosIncluidas: { id: string; titulo: string }[];
}

interface RegistroImpressao {
  id: string;
  dataHora: string;
  tipo: "PDF / Impressão" | "PNG" | "Imagem Copiada";
  statusProcesso: string;
  qtdFotos: number;
  totalFotos: number;
  snapshot?: SnapshotImpressao;
}

const STORAGE_HISTORICO_IMPRESSAO = "alpha_followup_historico_impressao_v1";

function formatarDataHoraAgora(): string {
  const agora = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(agora.getDate())}/${pad(agora.getMonth() + 1)}/${agora.getFullYear()} ${pad(
    agora.getHours()
  )}:${pad(agora.getMinutes())}`;
}

function carregarHistoricoStorage(): Record<string, RegistroImpressao[]> {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORICO_IMPRESSAO);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function clonarSnapshot(
  clienteAtual: ClienteFollowUp,
  processoAtual: ProcessoCarga
): SnapshotImpressao {
  const fotos = processoAtual.midias.filter((m) => m.tipo === "imagem");
  const incluidas = fotos
    .filter((f) => Boolean(f.incluirNaImpressao))
    .map((f) => ({
      id: f.id,
      titulo: f.legenda || f.nome || "Foto",
    }));

  // Evita estourar o localStorage caso haja URLs muito grandes
  const midiasLeves: MidiaItem[] = processoAtual.midias.map((m) => ({
    ...m,
    url: m.url && m.url.startsWith("data:") && m.url.length > 180000 ? "" : m.url,
  }));

  const clienteCopia: ClienteFollowUp = {
    ...clienteAtual,
    processos: [],
  };

  const processoCopia: ProcessoCarga = {
    ...processoAtual,
    historicoStatus: [...processoAtual.historicoStatus],
    midias: midiasLeves,
  };

  return {
    cliente: clienteCopia,
    processo: processoCopia,
    fotosIncluidas: incluidas,
  };
}

async function aguardarImagensCarregarem(container: HTMLElement) {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const timer = setTimeout(() => resolve(), 2500);
          img.addEventListener(
            "load",
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
          img.addEventListener(
            "error",
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        })
    )
  );
}

export function PrintFollowUpPage({
  clientes,
  clienteSelecionadoId,
  processoSelecionadoId,
  clienteInicialId,
  processoInicialId,
  onSelecionarCliente,
  onSelecionarProcesso,
  onToggleMidiaImpressao,
  onToggleImpressaoMidia,
  onAtualizarMidiasProcesso,
  configEmpresa,
}: PrintFollowUpPageProps) {
  const [baixandoPng, setBaixandoPng] = useState(false);
  const [copiandoPng, setCopiandoPng] = useState(false);
  const [copiadoSucesso, setCopiadoSucesso] = useState(false);
  const [erroExportacao, setErroExportacao] = useState<string | null>(null);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [registroVisualizando, setRegistroVisualizando] =
    useState<RegistroImpressao | null>(null);
  const [selecaoLocalPorProcesso, setSelecaoLocalPorProcesso] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [historicoPorProcesso, setHistoricoPorProcesso] = useState<
    Record<string, RegistroImpressao[]>
  >(() => carregarHistoricoStorage());

  const idClienteProp =
    clienteSelecionadoId || clienteInicialId || clientes[0]?.id || "";
  const [cliIdLocal, setCliIdLocal] = useState(idClienteProp);

  useEffect(() => {
    if (!idClienteProp) return;
    const existeCliente = clientes.some((c) => c.id === idClienteProp);
    if (existeCliente) {
      setCliIdLocal(idClienteProp);
    }
  }, [idClienteProp, clientes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_HISTORICO_IMPRESSAO,
        JSON.stringify(historicoPorProcesso)
      );
    } catch {
      // ignora erro de armazenamento local
    }
  }, [historicoPorProcesso]);

  useEffect(() => {
    if (!historicoAberto && !registroVisualizando) return;
    const aoPressionarEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (registroVisualizando) {
          setRegistroVisualizando(null);
        } else {
          setHistoricoAberto(false);
        }
      }
    };
    window.addEventListener("keydown", aoPressionarEsc);
    return () => window.removeEventListener("keydown", aoPressionarEsc);
  }, [historicoAberto, registroVisualizando]);

  const cliente = clientes.find((c) => c.id === cliIdLocal) || clientes[0];

  const idProcessoProp =
    processoSelecionadoId ||
    processoInicialId ||
    cliente?.processos[0]?.id ||
    "";
  const [procIdLocal, setProcIdLocal] = useState(idProcessoProp);

  useEffect(() => {
    if (!cliente) {
      setProcIdLocal("");
      return;
    }
    if (cliente.processos.length === 0) {
      setProcIdLocal("");
      return;
    }
    const existeNoCliente = cliente.processos.some((p) => p.id === procIdLocal);
    if (!existeNoCliente) {
      setProcIdLocal(cliente.processos[0].id);
    }
  }, [cliente, procIdLocal]);

  const processoBase: ProcessoCarga | undefined = cliente?.processos.find(
    (p) => p.id === procIdLocal
  );

  const mapaLocalProcesso = processoBase
    ? selecaoLocalPorProcesso[processoBase.id]
    : undefined;

  const processo: ProcessoCarga | undefined = processoBase
    ? {
        ...processoBase,
        midias: processoBase.midias.map((m) =>
          mapaLocalProcesso && m.id in mapaLocalProcesso
            ? { ...m, incluirNaImpressao: mapaLocalProcesso[m.id] }
            : m
        ),
      }
    : undefined;

  function registrarHistoricoImpressao(tipo: RegistroImpressao["tipo"]) {
    if (!cliente || !processo) return;
    const fotos = processo.midias.filter((m) => m.tipo === "imagem");
    const selecionadas = fotos.filter((f) => f.incluirNaImpressao).length;

    const novoRegistro: RegistroImpressao = {
      id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dataHora: formatarDataHoraAgora(),
      tipo,
      statusProcesso: processo.statusAtual,
      qtdFotos: selecionadas,
      totalFotos: fotos.length,
      snapshot: clonarSnapshot(cliente, processo),
    };

    setHistoricoPorProcesso((prev) => ({
      ...prev,
      [processo.id]: [novoRegistro, ...(prev[processo.id] || [])].slice(0, 20),
    }));
  }

  function handleLimparHistoricoProcesso() {
    if (!processo) return;
    setHistoricoPorProcesso((prev) => {
      const copia = { ...prev };
      delete copia[processo.id];
      return copia;
    });
  }

  function handleSelecionarClienteChange(novoClienteId: string) {
    setCliIdLocal(novoClienteId);
    onSelecionarCliente?.(novoClienteId);

    const found = clientes.find((c) => c.id === novoClienteId);
    const primeiroProcId = found?.processos[0]?.id || "";
    setProcIdLocal(primeiroProcId);
    onSelecionarProcesso?.(primeiroProcId);
  }

  function handleSelecionarProcessoChange(novoProcessoId: string) {
    setProcIdLocal(novoProcessoId);
    onSelecionarProcesso?.(novoProcessoId);
  }

  function handleToggleFoto(midiaId: string) {
    if (!cliente || !processo) return;

    const fotoAtual = processo.midias.find((m) => m.id === midiaId);
    const proximoValor = fotoAtual ? !fotoAtual.incluirNaImpressao : true;

    setSelecaoLocalPorProcesso((prev) => ({
      ...prev,
      [processo.id]: {
        ...(prev[processo.id] || {}),
        [midiaId]: proximoValor,
      },
    }));

    if (onToggleMidiaImpressao) {
      onToggleMidiaImpressao(midiaId);
    } else if (onToggleImpressaoMidia) {
      onToggleImpressaoMidia(cliente.id, processo.id, midiaId);
    } else if (onAtualizarMidiasProcesso) {
      onAtualizarMidiasProcesso(
        cliente.id,
        processo.id,
        processo.midias.map((m) =>
          m.id === midiaId ? { ...m, incluirNaImpressao: proximoValor } : m
        )
      );
    }
  }

  function handleDefinirTodasFotos(incluir: boolean) {
    if (!cliente || !processo) return;
    const fotos = processo.midias.filter((m) => m.tipo === "imagem");
    if (fotos.length === 0) return;

    const atualizacoes: Record<string, boolean> = {};
    fotos.forEach((f) => {
      atualizacoes[f.id] = incluir;
    });

    setSelecaoLocalPorProcesso((prev) => ({
      ...prev,
      [processo.id]: {
        ...(prev[processo.id] || {}),
        ...atualizacoes,
      },
    }));

    if (onAtualizarMidiasProcesso) {
      onAtualizarMidiasProcesso(
        cliente.id,
        processo.id,
        processo.midias.map((m) =>
          m.tipo === "imagem" ? { ...m, incluirNaImpressao: incluir } : m
        )
      );
    } else {
      fotos.forEach((f) => {
        if (Boolean(f.incluirNaImpressao) !== incluir) {
          if (onToggleMidiaImpressao) {
            onToggleMidiaImpressao(f.id);
          } else if (onToggleImpressaoMidia) {
            onToggleImpressaoMidia(cliente.id, processo.id, f.id);
          }
        }
      });
    }
  }

  function handleImprimirPdf() {
    if (!processo) return;
    setErroExportacao(null);
    registrarHistoricoImpressao("PDF / Impressão");

    const elemento = document.getElementById("followup-print-area");
    if (!elemento) {
      window.print();
      return;
    }

    const alturaPx = elemento.scrollHeight;
    const limitePaginaPx = 1040;
    const zoomNecessario =
      alturaPx > limitePaginaPx
        ? Math.max(0.68, Number((limitePaginaPx / alturaPx).toFixed(2)))
        : 1;

    const zoomAnterior =
      (elemento.style as CSSStyleDeclaration & { zoom?: string }).zoom || "";
    if (zoomNecessario < 1) {
      (elemento.style as CSSStyleDeclaration & { zoom?: string }).zoom =
        String(zoomNecessario);
    }

    const restaurarZoom = () => {
      (elemento.style as CSSStyleDeclaration & { zoom?: string }).zoom =
        zoomAnterior;
      window.removeEventListener("afterprint", restaurarZoom);
    };

    window.addEventListener("afterprint", restaurarZoom);
    window.print();
    setTimeout(restaurarZoom, 1500);
  }

  async function handleBaixarPng() {
    if (!processo) return;
    const elemento = document.getElementById("followup-print-area");
    if (!elemento) return;

    setBaixandoPng(true);
    setErroExportacao(null);
    try {
      await aguardarImagensCarregarem(elemento);

      const largura = elemento.scrollWidth;
      const altura = elemento.scrollHeight;

      const dataUrl = await toPng(elemento, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        cacheBust: true,
        width: largura,
        height: altura,
        style: {
          width: `${largura}px`,
          maxWidth: "none",
          margin: "0",
        },
      });

      const link = document.createElement("a");
      link.download = `followup-${processo.codigo.toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();

      registrarHistoricoImpressao("PNG");
    } catch {
      setErroExportacao(
        "Não foi possível gerar o PNG. Se houver fotos de links externos que bloqueiam imagem, envie uma foto pelo computador ou use Imprimir / PDF."
      );
    } finally {
      setBaixandoPng(false);
    }
  }

  async function handleCopiarImagem() {
    if (!processo) return;
    const elemento = document.getElementById("followup-print-area");
    if (!elemento) return;

    setCopiandoPng(true);
    setErroExportacao(null);
    try {
      await aguardarImagensCarregarem(elemento);

      const largura = elemento.scrollWidth;
      const altura = elemento.scrollHeight;

      const blob = await toBlob(elemento, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        cacheBust: true,
        width: largura,
        height: altura,
        style: {
          width: `${largura}px`,
          maxWidth: "none",
          margin: "0",
        },
      });

      if (!blob || !navigator.clipboard || typeof ClipboardItem === "undefined") {
        throw new Error("Clipboard indisponível");
      }

      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopiadoSucesso(true);
      registrarHistoricoImpressao("Imagem Copiada");
      setTimeout(() => setCopiadoSucesso(false), 2500);
    } catch {
      setErroExportacao(
        "Não foi possível copiar a imagem automaticamente neste navegador. Use 'Baixar PNG' ou 'Imprimir / PDF'."
      );
    } finally {
      setCopiandoPng(false);
    }
  }

  if (!cliente) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
        Nenhum cliente cadastrado.
      </div>
    );
  }

  const fotosDoProcesso = processo
    ? processo.midias.filter((m) => m.tipo === "imagem")
    : [];
  const qtdSelecionadas = fotosDoProcesso.filter(
    (f) => f.incluirNaImpressao
  ).length;
  const registrosProcesso = processo
    ? historicoPorProcesso[processo.id] || []
    : [];

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Cliente
              </label>
              <select
                value={cliente.id}
                onChange={(e) => handleSelecionarClienteChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Processo
              </label>
              <select
                value={processo?.id || ""}
                onChange={(e) => handleSelecionarProcessoChange(e.target.value)}
                disabled={cliente.processos.length === 0}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm disabled:bg-slate-100 disabled:text-slate-400"
              >
                {cliente.processos.length > 0 ? (
                  cliente.processos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.titulo}
                    </option>
                  ))
                ) : (
                  <option value="">Sem processos</option>
                )}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!processo}
              onClick={handleImprimirPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1C1C] text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition disabled:opacity-40"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              disabled={!processo || baixandoPng}
              onClick={handleBaixarPng}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0000C] text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{baixandoPng ? "Gerando PNG..." : "Baixar PNG"}</span>
            </button>

            <button
              type="button"
              disabled={!processo || copiandoPng}
              onClick={handleCopiarImagem}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-40"
            >
              {copiadoSucesso ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Imagem Copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{copiandoPng ? "Copiando..." : "Copiar Imagem"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!processo}
              onClick={() => setHistoricoAberto(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition disabled:opacity-40"
              title="Abrir histórico de impressão e exportação"
            >
              <History className="w-4 h-4 text-[#4D4F50]" />
              <span>Histórico ({registrosProcesso.length})</span>
            </button>
          </div>
        </div>

        {processo ? (
          <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <ImageIcon className="w-4 h-4 text-[#F0000C]" />
                <span>
                  Selecionar fotos para incluir no PDF / PNG ({qtdSelecionadas}{" "}
                  de {fotosDoProcesso.length})
                </span>
              </div>

              {fotosDoProcesso.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleDefinirTodasFotos(true)}
                    className="font-semibold text-[#1B1C1C] hover:text-[#F0000C] hover:underline"
                  >
                    Marcar todas
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => handleDefinirTodasFotos(false)}
                    className="font-semibold text-slate-500 hover:text-[#1B1C1C] hover:underline"
                  >
                    Desmarcar todas
                  </button>
                </div>
              )}
            </div>

            {fotosDoProcesso.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {fotosDoProcesso.map((foto, i) => {
                  const marcada = Boolean(foto.incluirNaImpressao);
                  return (
                    <label
                      key={foto.id}
                      className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer transition ${
                        marcada
                          ? "bg-red-50/60 border-[#F0000C] text-[#1B1C1C] font-semibold"
                          : "bg-slate-50 border-slate-200 text-slate-500"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={marcada}
                        onChange={() => handleToggleFoto(foto.id)}
                        className="accent-[#F0000C]"
                      />
                      {foto.url && (
                        <img
                          src={foto.url}
                          alt={foto.legenda || foto.nome}
                          className="w-7 h-7 rounded object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      <span className="max-w-[180px] truncate">
                        Foto {i + 1}: {foto.legenda || foto.nome}
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Este processo ainda não possui fotos cadastradas.
              </p>
            )}
          </div>
        ) : (
          <div className="border-t border-slate-200 pt-3.5 text-xs text-slate-500">
            Cliente: <strong className="text-slate-700">{cliente.nome}</strong>{" "}
            — sem processos cadastrados.
          </div>
        )}

        {erroExportacao && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2">
            {erroExportacao}
          </p>
        )}
      </div>

      {processo && (
        <FollowUpPrintSheet
          cliente={cliente}
          processo={processo}
          configEmpresa={configEmpresa}
        />
      )}

      {/* Painel flutuante do Histórico de Impressão / Exportação */}
      {historicoAberto && processo && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/45 flex justify-end"
          onClick={() => setHistoricoAberto(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Histórico de Impressão e Exportação"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between p-5"
          >
            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[#F0000C]" />
                    <h2 className="text-base font-bold text-slate-900">
                      Histórico de Impressão
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {processo.codigo} — {cliente.nome}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setHistoricoAberto(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                  aria-label="Fechar histórico"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {registrosProcesso.length > 0 ? (
                <div className="space-y-2.5">
                  {registrosProcesso.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {reg.tipo}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {reg.dataHora}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-slate-600">
                        <span>
                          Status: <strong>{reg.statusProcesso}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Fotos: {reg.qtdFotos}/{reg.totalFotos}
                        </span>
                      </div>

                      {reg.snapshot && reg.snapshot.fotosIncluidas.length > 0 && (
                        <p className="text-[11px] text-slate-500 line-clamp-2">
                          Incluídas:{" "}
                          {reg.snapshot.fotosIncluidas
                            .map((f) => f.titulo)
                            .join(", ")}
                        </p>
                      )}

                      {reg.snapshot && (
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setRegistroVisualizando(reg)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-100 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver o que foi impresso</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  Nenhuma impressão ou exportação registrada para este processo
                  ainda.
                </div>
              )}
            </div>

            {registrosProcesso.length > 0 && (
              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleLimparHistoricoProcesso}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpar histórico</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHistoricoAberto(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:opacity-95"
                >
                  Fechar
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Modal de visualização do snapshot impresso */}
      {registroVisualizando?.snapshot && (
        <div
          className="no-print fixed inset-0 z-[60] bg-slate-950/65 flex items-center justify-center p-4"
          onClick={() => setRegistroVisualizando(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Visualização da impressão registrada"
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-100 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            <div className="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-bold text-slate-900">
                  {registroVisualizando.tipo}
                </span>
                <span className="text-slate-400 mx-2">•</span>
                <span className="font-mono text-slate-600">
                  {registroVisualizando.dataHora}
                </span>
                <span className="text-slate-400 mx-2">•</span>
                <span className="text-slate-600">
                  Status: <strong>{registroVisualizando.statusProcesso}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setRegistroVisualizando(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Fechar visualização</span>
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto">
              <FollowUpPrintSheet
                cliente={registroVisualizando.snapshot.cliente}
                processo={registroVisualizando.snapshot.processo}
                configEmpresa={configEmpresa}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}