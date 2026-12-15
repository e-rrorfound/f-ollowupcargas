import React, { useEffect, useState } from "react";
import { PlaySquare, Link2, QrCode } from "lucide-react";
import { ClienteFollowUp, ConfigEmpresa, ProcessoCarga } from "../types/followup";

type PadraoData = "BR" | "US";

interface FollowUpPrintSheetProps {
  cliente: ClienteFollowUp;
  processo: ProcessoCarga;
  configEmpresa: ConfigEmpresa;
}

export function FollowUpPrintSheet({
  cliente,
  processo,
  configEmpresa,
}: FollowUpPrintSheetProps) {
  const [observacoesEditadas, setObservacoesEditadas] = useState<
    Record<string, string>
  >({});
  const [padraoData, setPadraoData] = useState<PadraoData>("BR");

  useEffect(() => {
    setObservacoesEditadas({});
  }, [processo.id]);

  const fotosSelecionadas = processo.midias.filter(
    (m) => m.tipo === "imagem" && m.incluirNaImpressao
  );
  const totalFotos = processo.midias.filter((m) => m.tipo === "imagem").length;

  const dataEmissao = new Date().toLocaleDateString("pt-BR");
  const corDestaque = "#F0000C";
  const srcLogoTopo = "/logo-alpha.png";
  const temVideo = Boolean(processo.videoUrl && processo.videoUrl.trim());
  const qrCodeUrl = temVideo
    ? `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=2&data=${encodeURIComponent(
        processo.videoUrl!.trim()
      )}`
    : "";

  const normalizar = (txt: string) =>
    txt
      .trim()
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  // Converte DD/MM/AAAA para MM/DD/AA no padrão EUA, mantendo DD/MM/AAAA no PT-BR
  const formatarDataRegiao = (valor: string, padrao: PadraoData) => {
    if (!valor) return valor;

    const matchBr = valor.match(/(\d{2})\/(\d{2})\/(\d{4})(.*)/);
    if (!matchBr) return valor;

    const [, dia, mes, ano, resto] = matchBr;
    if (padrao === "US") {
      const anoDoisDigitos = ano.slice(-2);
      return `${mes}/${dia}/${anoDoisDigitos}${resto}`;
    }

    return `${dia}/${mes}/${ano}${resto}`;
  };

  const historico = processo.historicoStatus || [];
  const ultimoEvento = historico[historico.length - 1];
  const processoConcluido = ultimoEvento
    ? normalizar(ultimoEvento.status) === "ENTREGUE"
    : false;

  const itensTimeline = historico.map((ev, index) => {
    const isUltimo = index === historico.length - 1;
    const isEtapaPassada = !isUltimo || processoConcluido;

    const estiloBadge: React.CSSProperties = isEtapaPassada
      ? {
          backgroundColor: "transparent",
          color: "#FFFFFF",
          border: "1px solid rgba(255, 255, 255, 0.35)",
        }
      : {
          backgroundColor: "#F0000C",
          color: "#FFFFFF",
          border: "1px solid #F0000C",
        };

    return {
      id: ev.id,
      dataHora: ev.dataHora,
      status: ev.status.toUpperCase(),
      observacao: ev.observacao,
      estiloBadge,
    };
  });

  return (
    <div
      id="followup-print-area"
      className="bg-white text-[#1B1C1C] w-[600px] max-w-full mx-auto overflow-hidden print:w-full print:max-w-none print:mx-0 print:overflow-visible"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Faixa vermelha no topo da página */}
      <div className="h-[4px] w-full bg-[#F0000C]" />
      <div className="conteudo-print px-5 pt-3.5 pb-4 space-y-3 bg-white print:px-4 print:pt-2.5 print:pb-3 print:space-y-2.5">
        {/* Cabeçalho: Logo da pasta public/ + "COMÉRCIO EXTERIOR" abaixo */}
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col items-start">
            <img
              src={srcLogoTopo}
              alt={configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"}
              className="h-6 w-auto object-contain block"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallbackApplied) return;
                img.dataset.fallbackApplied = "1";
                img.src = "/logo-alpha.png";
              }}
            />
            <span
              className="text-[7px] font-bold uppercase tracking-[0.08rem] text-[#4D4F50] mt-0.5"
              style={{ marginLeft: "10px" }}
            >
              COMÉRCIO EXTERIOR
            </span>
          </div>

          <div className="bg-[#1B1C1C] text-white rounded-lg px-3 py-1.5 text-[10px] leading-tight shrink-0">
            <p className="font-semibold tracking-wide">
              DOCUMENTO: <span className="font-bold">{processo.codigo}</span>
            </p>
            <p className="text-[#C4C9CC]">
              EMISSÃO:{" "}
              <span className="text-white font-semibold">{dataEmissao}</span>
            </p>
            <p className="text-[#C4C9CC]">
              STATUS:{" "}
              <span
                className="font-bold uppercase"
                style={{ color: "#FF6B72" }}
              >
                {processo.statusAtual}
              </span>
            </p>
          </div>
        </header>

        {/* Título centralizado */}
        <div className="text-center">
          <h1 className="text-lg sm:text-xl font-extrabold tracking-wide text-[#1B1C1C] uppercase leading-tight">
            FOLLOW UP DE IMPORTAÇÃO
          </h1>
          <div
            className="w-10 h-1 mx-auto mt-1 rounded-full"
            style={{ backgroundColor: corDestaque }}
          />
        </div>

        {/* Grade de 2 colunas fixas com os dados do processo */}
        <section className="bg-[#F5F7F9] border border-[#E2E6EA] rounded-xl px-4 py-3 grid grid-cols-2 gap-x-6 gap-y-2 text-[11px] print:py-2.5">
          <div className="space-y-1.5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                CLIENTE:
              </p>
              <p className="text-xs font-bold text-[#1B1C1C] leading-tight">
                {cliente.nome}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                PROCESSO:
              </p>
              <p className="font-semibold text-[#1B1C1C] leading-tight">
                {processo.codigo} / {processo.titulo}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                CLASSIFICAÇÃO:
              </p>
              <p className="font-medium text-[#1B1C1C] leading-tight">
                {processo.classificacao || "—"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                INVOICE:
              </p>
              <p className="font-bold text-[#1B1C1C] leading-tight">
                {processo.invoice || "—"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                EXPORTADOR:
              </p>
              <p className="font-medium text-[#1B1C1C] leading-tight">
                {processo.exportador || "—"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                INCOTERM:
              </p>
              <p className="font-semibold text-[#1B1C1C] leading-tight">
                {processo.incoterm || "—"}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                MODAL:
              </p>
              <p className="font-bold text-[#1B1C1C] leading-tight">
                {processo.modal || "—"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                ORIGEM:
              </p>
              <p className="font-semibold text-[#1B1C1C] leading-tight">
                {processo.origem}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                DESTINO:
              </p>
              <p className="font-semibold text-[#1B1C1C] leading-tight">
                {processo.destino}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                EMBARQUE:
              </p>
              <p className="font-bold text-[#1B1C1C] leading-tight">
                {processo.dataEmbarque || "—"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                CHEGADA (PREV.):
              </p>
              <p className="font-bold text-[#1B1C1C] leading-tight">
                {processo.dataChegada || processo.previsaoEntrega || "—"}
              </p>
            </div>
          </div>
        </section>

        {/* Bloco escuro: STATUS DO PROCESSO */}
        <section className="bg-[#1B1C1C] text-white rounded-xl px-4 py-3 space-y-2 print:py-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-1.5">
            <div className="flex items-center gap-2">
              <span
                className="w-1 h-3.5 rounded-full"
                style={{ backgroundColor: corDestaque }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider">
                STATUS DO PROCESSO
              </h2>
            </div>

            <select
              value={padraoData}
              onChange={(e) => setPadraoData(e.target.value as PadraoData)}
              aria-label="Formato de data"
              className="print:hidden bg-[#2A2C2D] text-white border border-white/20 rounded px-2 py-0.5 text-[10px] font-semibold outline-none focus:border-[#F0000C]"
            >
              <option value="BR">PT-BR (DD/MM/AAAA)</option>
              <option value="US">EUA (MM/DD/AA)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            {itensTimeline.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 text-[11px] border-b border-white/10 last:border-b-0 pb-1.5 last:pb-0"
              >
                <span className="font-mono text-[10px] text-[#C4C9CC] shrink-0 min-w-[110px]">
                  {formatarDataRegiao(item.dataHora, padraoData)}
                </span>

                <span
                  className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide shrink-0 min-w-[88px] text-center"
                  style={item.estiloBadge}
                >
                  {item.status}
                </span>

                <div
                  contentEditable
                  suppressContentEditableWarning
                  title="Clique para editar este texto apenas nesta impressão"
                  onBlur={(e) => {
                    const novoTexto = e.currentTarget.textContent ?? "";
                    setObservacoesEditadas((prev) => ({
                      ...prev,
                      [item.id]: novoTexto,
                    }));
                  }}
                  className="text-white/95 leading-snug outline-none rounded px-1 -mx-1 transition cursor-text hover:bg-white/10 focus:bg-white/10 focus:ring-1 focus:ring-white/40 print:hover:bg-transparent print:focus:ring-0"
                >
                  {observacoesEditadas[item.id] ?? item.observacao}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Seção FOTOS: só aparece quando houver fotos selecionadas */}
        {fotosSelecionadas.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className="w-1 h-4 rounded-full"
                style={{ backgroundColor: corDestaque }}
              />
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#1B1C1C] leading-tight">
                  FOTOS
                </h2>
                <p className="text-[10px] uppercase tracking-wider text-[#4D4F50] leading-tight">
                  REGISTRO FOTOGRÁFICO DA OPERAÇÃO ({fotosSelecionadas.length} de{" "}
                  {totalFotos} selecionadas para impressão)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {fotosSelecionadas.map((foto, idx) => (
                <figure
                  key={foto.id}
                  className="bg-[#F5F7F9] border border-[#E2E6EA] rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="h-32 print:h-24 bg-slate-100 overflow-hidden">
                    <img
                      src={foto.url}
                      alt={foto.legenda || foto.nome}
                      crossOrigin="anonymous"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="px-2 py-1.5 text-[10px] font-medium text-[#1B1C1C] leading-tight">
                    {idx + 1}. {foto.legenda || foto.nome}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Bloco LINK PARA VÍDEO + QR CODE */}
        {temVideo && (
          <section className="bg-[#F5F7F9] border border-[#E2E6EA] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: corDestaque }}
              >
                <PlaySquare className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#4D4F50]">
                  LINK PARA VÍDEO:
                </p>
                <a
                  href={processo.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-semibold text-[#1B1C1C] underline break-all inline-flex items-center gap-1"
                >
                  <span>{processo.videoUrl}</span>
                  <Link2 className="w-3 h-3 shrink-0" />
                </a>
                <p className="text-[9px] text-[#4D4F50] mt-0.5 flex items-center gap-1">
                  <QrCode className="w-3 h-3" />
                  <span>Aponte a câmera para o QR Code para abrir o vídeo</span>
                </p>
              </div>
            </div>

            <div className="bg-white p-1 rounded border border-[#E2E6EA] shrink-0">
              <img
                src={qrCodeUrl}
                alt="QR Code do vídeo"
                crossOrigin="anonymous"
                className="w-14 h-14 object-contain"
              />
            </div>
          </section>
        )}
      </div>

      {/* Linha vermelha logo acima do rodapé preto */}
      <div className="rodape-print w-full h-[3px] bg-[#F0000C]" />

      {/* Rodapé: imagem /of-alpha.png sem fundo + escrita "alpha" ao lado */}
      <footer className="bg-[#1B1C1C] text-white px-5 py-1.5 flex items-center justify-between gap-2 text-[10px]">
        <span className="text-[#C4C9CC]">
          {configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"} •{" "}
          {configEmpresa.subtitulo || "Acompanhamento de Importação"}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <img
            src="/of-alpha.png"
            alt="Símbolo Alpha"
            className="h-3.5 w-auto object-contain block"
          />
          <span className="font-extrabold tracking-tight text-white leading-none text-xs">
            alpha
          </span>
        </div>
      </footer>
    </div>
  );
}