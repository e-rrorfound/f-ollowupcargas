import { useEffect, useState } from "react";
import { Printer, Download, Copy, Check, Image as ImageIcon } from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import { ClienteFollowUp, ConfigEmpresa, ProcessoCarga } from "../types/followup";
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
  configEmpresa: ConfigEmpresa;
  onAtualizarConfigEmpresa?: React.Dispatch<React.SetStateAction<ConfigEmpresa>>;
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

async function capturarElementoSemCorte(elementoOriginal: HTMLElement) {
  await aguardarImagensCarregarem(elementoOriginal);

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-10000px";
  wrapper.style.top = "0";
  wrapper.style.width = "900px";
  wrapper.style.backgroundColor = "#ffffff";
  wrapper.style.zIndex = "-1";

  const clone = elementoOriginal.cloneNode(true) as HTMLElement;
  clone.style.width = "900px";
  clone.style.maxWidth = "900px";
  clone.style.margin = "0";
  clone.style.boxShadow = "none";

  const imgsOriginais = Array.from(elementoOriginal.querySelectorAll("img"));
  const imgsClones = Array.from(clone.querySelectorAll("img"));
  imgsClones.forEach((imgClone, index) => {
    const imgOrig = imgsOriginais[index];
    if (imgOrig?.currentSrc) {
      imgClone.src = imgOrig.currentSrc;
    }
  });

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  await aguardarImagensCarregarem(clone);
  const largura = clone.scrollWidth || 900;
  const altura = clone.scrollHeight;

  return { wrapper, clone, largura, altura };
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
  configEmpresa,
}: PrintFollowUpPageProps) {
  const [baixandoPng, setBaixandoPng] = useState(false);
  const [copiandoPng, setCopiandoPng] = useState(false);
  const [copiadoSucesso, setCopiadoSucesso] = useState(false);
  const [erroExportacao, setErroExportacao] = useState<string | null>(null);

  const idClienteProp =
    clienteSelecionadoId || clienteInicialId || clientes[0]?.id || "";
  const [cliIdLocal, setCliIdLocal] = useState(idClienteProp);

  useEffect(() => {
    if (idClienteProp) {
      setCliIdLocal(idClienteProp);
    }
  }, [idClienteProp]);

  const cliente = clientes.find((c) => c.id === cliIdLocal) || clientes[0];

  const idProcessoProp =
    processoSelecionadoId ||
    processoInicialId ||
    cliente?.processos[0]?.id ||
    "";
  const [procIdLocal, setProcIdLocal] = useState(idProcessoProp);

  useEffect(() => {
    const existeNoCliente = cliente?.processos.some(
      (p) => p.id === idProcessoProp
    );
    if (existeNoCliente && idProcessoProp) {
      setProcIdLocal(idProcessoProp);
    } else if (cliente?.processos[0]) {
      setProcIdLocal(cliente.processos[0].id);
    }
  }, [cliente, idProcessoProp]);

  const processo: ProcessoCarga | undefined =
    cliente?.processos.find((p) => p.id === procIdLocal) ||
    cliente?.processos[0];

  function handleSelecionarClienteChange(novoClienteId: string) {
    setCliIdLocal(novoClienteId);
    onSelecionarCliente?.(novoClienteId);

    const found = clientes.find((c) => c.id === novoClienteId);
    if (found?.processos[0]) {
      setProcIdLocal(found.processos[0].id);
      onSelecionarProcesso?.(found.processos[0].id);
    }
  }

  function handleSelecionarProcessoChange(novoProcessoId: string) {
    setProcIdLocal(novoProcessoId);
    onSelecionarProcesso?.(novoProcessoId);
  }

  function handleToggleFoto(midiaId: string) {
    if (!cliente || !processo) return;
    if (onToggleMidiaImpressao) {
      onToggleMidiaImpressao(midiaId);
    } else if (onToggleImpressaoMidia) {
      onToggleImpressaoMidia(cliente.id, processo.id, midiaId);
    }
  }

  function handleImprimirPdf() {
    setErroExportacao(null);
    const elemento = document.getElementById("followup-print-area");
    if (!elemento) {
      window.print();
      return;
    }

    const alturaPx = elemento.scrollHeight;
    // Altura útil aproximada de 1 página A4 em 96dpi (~1050px)
    const limitePaginaPx = 1040;
    const zoomNecessario =
      alturaPx > limitePaginaPx
        ? Math.max(0.68, Number((limitePaginaPx / alturaPx).toFixed(2)))
        : 1;

    const zoomAnterior = (elemento.style as CSSStyleDeclaration & { zoom?: string }).zoom || "";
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
    } catch {
      setErroExportacao(
        "Não foi possível gerar o PNG. Se houver fotos de links externos que bloqueiam imagem, envie uma foto pelo computador ou use Imprimir / PDF."
      );
    } finally {
      setBaixandoPng(false);
    }
  }

  async function handleCopiarImagem() {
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
      setTimeout(() => setCopiadoSucesso(false), 2500);
    } catch {
      setErroExportacao(
        "Não foi possível copiar a imagem automaticamente neste navegador. Use 'Baixar PNG' ou 'Imprimir / PDF'."
      );
    } finally {
      setCopiandoPng(false);
    }
  }

  if (!cliente || !processo) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
        Nenhum cliente ou processo disponível para impressão.
      </div>
    );
  }

  const fotosDoProcesso = processo.midias.filter((m) => m.tipo === "imagem");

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
                value={processo.id}
                onChange={(e) => handleSelecionarProcessoChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {cliente.processos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} — {p.titulo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleImprimirPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1C1C] text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              disabled={baixandoPng}
              onClick={handleBaixarPng}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0000C] text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{baixandoPng ? "Gerando PNG..." : "Baixar PNG"}</span>
            </button>

            <button
              type="button"
              disabled={copiandoPng}
              onClick={handleCopiarImagem}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-60"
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
          </div>
        </div>

        <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <ImageIcon className="w-4 h-4 text-[#F0000C]" />
            <span>
              Selecionar fotos para incluir no PDF / PNG (
              {fotosDoProcesso.filter((f) => f.incluirNaImpressao).length} de{" "}
              {fotosDoProcesso.length})
            </span>
          </div>

          {fotosDoProcesso.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {fotosDoProcesso.map((foto, i) => (
                <label
                  key={foto.id}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer transition ${
                    foto.incluirNaImpressao
                      ? "bg-red-50/60 border-[#F0000C] text-[#1B1C1C] font-semibold"
                      : "bg-slate-50 border-slate-200 text-slate-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={foto.incluirNaImpressao}
                    onChange={() => handleToggleFoto(foto.id)}
                    className="accent-[#F0000C]"
                  />
                  <span>
                    Foto {i + 1}: {foto.legenda || foto.nome}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Este processo ainda não possui fotos cadastradas.
            </p>
          )}
        </div>

        {erroExportacao && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2">
            {erroExportacao}
          </p>
        )}
      </div>

      <FollowUpPrintSheet
        cliente={cliente}
        processo={processo}
        configEmpresa={configEmpresa}
      />
    </div>
  );
}