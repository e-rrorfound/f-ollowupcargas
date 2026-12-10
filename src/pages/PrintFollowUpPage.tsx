import React, { useState, useEffect } from "react";
import {
  Printer,
  Upload,
  RotateCcw,
  Building2,
  Download,
  Copy,
  Check,
} from "lucide-react";
import { ClienteFollowUp, ConfigEmpresa } from "../types/followup";
import { configEmpresaInicial } from "../data/mockData";
import { Topbar } from "../components/Topbar";
import { FollowUpPrintSheet } from "../components/FollowUpPrintSheet";

interface PrintFollowUpPageProps {
  clientes: ClienteFollowUp[];
  configEmpresa: ConfigEmpresa;
  onAtualizarConfigEmpresa: (novaConfig: ConfigEmpresa) => void;
  clienteInicialId?: string;
  processoInicialId?: string;
}

export function PrintFollowUpPage({
  clientes,
  configEmpresa,
  onAtualizarConfigEmpresa,
  clienteInicialId,
  processoInicialId,
}: PrintFollowUpPageProps) {
  const [clienteId, setClienteId] = useState<string>(
    clienteInicialId || clientes[0]?.id || ""
  );
  const [processoId, setProcessoId] = useState<string>(processoInicialId || "");
  const [mostrarConfigEmpresa, setMostrarConfigEmpresa] = useState(false);
  const [copiadoImagem, setCopiadoImagem] = useState(false);

  useEffect(() => {
    if (clienteInicialId) {
      setClienteId(clienteInicialId);
    }
  }, [clienteInicialId]);

  const clienteSelecionado =
    clientes.find((c) => c.id === clienteId) || clientes[0] || null;

  useEffect(() => {
    if (!clienteSelecionado) {
      setProcessoId("");
      return;
    }
    if (
      processoInicialId &&
      clienteSelecionado.processos.some((p) => p.id === processoInicialId)
    ) {
      setProcessoId(processoInicialId);
    } else if (
      !clienteSelecionado.processos.some((p) => p.id === processoId)
    ) {
      setProcessoId(clienteSelecionado.processos[0]?.id || "");
    }
  }, [clienteSelecionado, processoInicialId, processoId]);

  const processoSelecionado =
    clienteSelecionado?.processos.find((p) => p.id === processoId) ||
    clienteSelecionado?.processos[0] ||
    null;

  function handleUploadLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onAtualizarConfigEmpresa({
          ...configEmpresa,
          logoUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleImprimir() {
    window.print();
  }

  async function gerarCanvasFollowUp(): Promise<HTMLCanvasElement | null> {
    if (!clienteSelecionado || !processoSelecionado) return null;

    const largura = 900;
    const eventos = processoSelecionado.historicoStatus;
    const fotos = processoSelecionado.midias.filter(
      (m) => m.tipo === "imagem" && m.incluirNaImpressao
    );
    const altura = 360 + eventos.length * 46 + fotos.length * 220;

    const canvas = document.createElement("canvas");
    const escala = 2;
    canvas.width = largura * escala;
    canvas.height = altura * escala;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.scale(escala, escala);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, largura, altura);

    // Faixa superior com cor da empresa
    ctx.fillStyle = configEmpresa.corDestaque || "#1d4ed8";
    ctx.fillRect(0, 0, largura, 10);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("FOLLOW-UP DE PROCESSO", 40, 50);

    ctx.fillStyle = "#64748b";
    ctx.font = "13px sans-serif";
    ctx.fillText(
      `${configEmpresa.nomeEmpresa} • Código: ${processoSelecionado.codigo}`,
      40,
      74
    );

    // Bloco cliente e rota
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(40, 96, largura - 80, 108);
    ctx.strokeStyle = "#e2e8f0";
    ctx.strokeRect(40, 96, largura - 80, 108);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`Cliente: ${clienteSelecionado.nome}`, 58, 124);

    ctx.fillStyle = "#334155";
    ctx.font = "13px sans-serif";
    ctx.fillText(
      `Processo: ${processoSelecionado.titulo} | Status: ${processoSelecionado.statusAtual}`,
      58,
      150
    );
    ctx.fillText(
      `Rota: ${processoSelecionado.origem} -> ${processoSelecionado.destino}`,
      58,
      176
    );

    // Histórico
    let y = 236;
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Histórico de Atualizações", 40, y);
    y += 24;

    ctx.font = "12px sans-serif";
    for (const ev of eventos) {
      ctx.fillStyle = "#0f172a";
      ctx.fillText(
        `[${ev.status}] ${ev.observacao} (${ev.dataHora})`,
        40,
        y
      );
      y += 28;
    }

    // Fotos marcadas para impressão
    for (const foto of fotos) {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = foto.url;
        });

        if (img.width > 0) {
          y += 10;
          ctx.drawImage(img, 40, y, 240, 165);
          ctx.fillStyle = "#334155";
          ctx.font = "12px sans-serif";
          ctx.fillText(foto.legenda || foto.nome, 296, y + 24);
          y += 180;
        }
      } catch {
        // Ignora imagem externa bloqueada por CORS no canvas
      }
    }

    return canvas;
  }

  async function handleBaixarImagem() {
    const canvas = await gerarCanvasFollowUp();
    if (!canvas || !processoSelecionado) return;

    const link = document.createElement("a");
    link.download = `followup-${processoSelecionado.codigo}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function handleCopiarImagem() {
    const canvas = await gerarCanvasFollowUp();
    if (!canvas || !navigator.clipboard || !window.ClipboardItem) {
      await handleBaixarImagem();
      return;
    }

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setCopiadoImagem(true);
        setTimeout(() => setCopiadoImagem(false), 2500);
      } catch {
        await handleBaixarImagem();
      }
    }, "image/png");
  }

  return (
    <div className="space-y-6">
      <Topbar
        titulo="Follow-up & Impressão PDF"
        subtitulo="Imprima/salve em PDF ou gere uma imagem para colar no corpo do e-mail."
        acaoDireita={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMostrarConfigEmpresa((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
            >
              <Building2 className="w-4 h-4" />
              <span>Logo & Empresa</span>
            </button>

            <button
              type="button"
              onClick={handleCopiarImagem}
              disabled={!clienteSelecionado || !processoSelecionado}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 transition"
            >
              {copiadoImagem ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Imagem Copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar Imagem</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBaixarImagem}
              disabled={!clienteSelecionado || !processoSelecionado}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 transition"
            >
              <Download className="w-4 h-4" />
              <span>Baixar PNG</span>
            </button>

            <button
              type="button"
              onClick={handleImprimir}
              disabled={!clienteSelecionado || !processoSelecionado}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        }
      />

      <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            Cliente
          </label>
          <select
            value={clienteSelecionado?.id || ""}
            onChange={(e) => {
              const novoClienteId = e.target.value;
              setClienteId(novoClienteId);
              const cli = clientes.find((c) => c.id === novoClienteId);
              setProcessoId(cli?.processos[0]?.id || "");
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} ({c.processos.length} processo(s))
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            Processo do Cliente
          </label>
          <select
            value={processoSelecionado?.id || ""}
            onChange={(e) => setProcessoId(e.target.value)}
            disabled={
              !clienteSelecionado || clienteSelecionado.processos.length === 0
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {clienteSelecionado?.processos.length ? (
              clienteSelecionado.processos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} — {p.titulo} ({p.statusAtual})
                </option>
              ))
            ) : (
              <option value="">Sem processos cadastrados</option>
            )}
          </select>
        </div>
      </div>

      {mostrarConfigEmpresa && (
        <div className="no-print bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Identidade da Empresa no Relatório / Recibo
            </h3>
            <button
              type="button"
              onClick={() => onAtualizarConfigEmpresa(configEmpresaInicial)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar padrão</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Nome da Empresa
              </label>
              <input
                type="text"
                value={configEmpresa.nomeEmpresa}
                onChange={(e) =>
                  onAtualizarConfigEmpresa({
                    ...configEmpresa,
                    nomeEmpresa: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Subtítulo
              </label>
              <input
                type="text"
                value={configEmpresa.subtitulo}
                onChange={(e) =>
                  onAtualizarConfigEmpresa({
                    ...configEmpresa,
                    subtitulo: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Cor de Destaque
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={configEmpresa.corDestaque}
                  onChange={(e) =>
                    onAtualizarConfigEmpresa({
                      ...configEmpresa,
                      corDestaque: e.target.value,
                    })
                  }
                  className="h-10 w-14 rounded-lg border border-slate-300 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600">
                  {configEmpresa.corDestaque}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition">
              <Upload className="w-4 h-4" />
              <span>Enviar Logo da Empresa</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadLogo}
                className="hidden"
              />
            </label>
            <span className="text-xs text-slate-400">
              Ou coloque uma imagem em <code>public/logo-empresa.png</code>.
            </span>
          </div>
        </div>
      )}

      {clienteSelecionado && processoSelecionado ? (
        <FollowUpPrintSheet
          cliente={clienteSelecionado}
          processo={processoSelecionado}
          configEmpresa={configEmpresa}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Cadastre um cliente e ao menos um processo para gerar o follow-up.
        </div>
      )}
    </div>
  );
}