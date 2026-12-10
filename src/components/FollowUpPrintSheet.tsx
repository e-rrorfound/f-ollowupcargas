import { useState } from "react";
import { MapPin, ArrowRight, Video, Calendar, FileCheck2 } from "lucide-react";
import { ClienteFollowUp, ConfigEmpresa, ProcessoCarga } from "../types/followup";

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
  const [erroLogo, setErroLogo] = useState(false);

  const fotosParaImprimir = processo.midias.filter(
    (m) => m.tipo === "imagem" && m.incluirNaImpressao
  );

  const videosParaImprimir = processo.midias.filter(
    (m) => m.tipo === "video" && m.incluirNaImpressao
  );

  const dataEmissao = new Date().toLocaleDateString("pt-BR");

  return (
    <div
      id="followup-print-area"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-slate-900 space-y-6"
    >
      {/* Cabeçalho com logo da empresa e identificação do follow-up */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-4">
          {!erroLogo && configEmpresa.logoUrl ? (
            <img
              src={configEmpresa.logoUrl}
              alt={configEmpresa.nomeEmpresa}
              onError={() => setErroLogo(true)}
              className="h-14 w-auto max-w-[160px] object-contain"
            />
          ) : (
            <div
              className="h-12 px-4 rounded-xl flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: configEmpresa.corDestaque }}
            >
              {configEmpresa.nomeEmpresa}
            </div>
          )}

          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              FOLLOW-UP DE PROCESSO
            </h2>
            <p className="text-xs text-slate-500">
              {configEmpresa.nomeEmpresa} • {configEmpresa.subtitulo}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs text-slate-600 space-y-0.5">
          <p className="font-bold text-slate-900">
            Código: <span className="font-mono">{processo.codigo}</span>
          </p>
          <p>Emissão: {dataEmissao}</p>
        </div>
      </div>

      {/* Dados do cliente e resumo do processo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Dados do Cliente
          </p>
          <p className="text-base font-bold text-slate-900">{cliente.nome}</p>
          <p className="text-xs text-slate-600">{cliente.empresaOuDocumento}</p>
          <p className="text-xs text-slate-600">Contato: {cliente.contato}</p>
          {cliente.endereco && (
            <p className="text-xs text-slate-600">Endereço: {cliente.endereco}</p>
          )}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Processo & Status Atual
            </p>
            <span
              className="px-3 py-1 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: configEmpresa.corDestaque }}
            >
              {processo.statusAtual}
            </span>
          </div>

          <p className="text-sm font-bold text-slate-900">{processo.titulo}</p>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{processo.origem}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{processo.destino}</span>
          </div>

          {processo.previsaoEntrega && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Previsão de entrega: {processo.previsaoEntrega}</span>
            </div>
          )}
        </div>
      </div>

      {/* Histórico de atualizações / mudanças de status */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <FileCheck2 className="w-4 h-4 text-slate-600" />
          <span>Histórico de Atualizações do Processo</span>
        </div>

        <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {processo.historicoStatus.map((evento) => (
            <div
              key={evento.id}
              className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white"
            >
              <div>
                <span className="inline-block text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-md mr-2">
                  {evento.status}
                </span>
                <span className="text-xs text-slate-700">{evento.observacao}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">
                {evento.dataHora}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fotos anexadas para impressão */}
      {fotosParaImprimir.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Registro Fotográfico ({fotosParaImprimir.length})
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fotosParaImprimir.map((foto) => (
              <div
                key={foto.id}
                className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  <img
                    src={foto.url}
                    alt={foto.legenda || foto.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 bg-white border-t border-slate-100">
                  <p className="text-xs font-medium text-slate-700">
                    {foto.legenda || foto.nome}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evidências em vídeo */}
      {videosParaImprimir.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Video className="w-4 h-4 text-slate-600" />
            <span>Evidências em Vídeo</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            {videosParaImprimir.map((vid) => (
              <div
                key={vid.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
              >
                <span className="font-semibold text-slate-800">
                  {vid.legenda || vid.nome}
                </span>
                {vid.url.startsWith("blob:") ? (
                  <span className="text-slate-500">
                    Arquivo local anexado: {vid.nome}
                  </span>
                ) : (
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-700 underline break-all"
                  >
                    {vid.url}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}