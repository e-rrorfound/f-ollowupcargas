import React, { useState } from "react";
import {
  ImagePlus,
  Video,
  Trash2,
  Printer,
  Link as LinkIcon,
  EyeOff,
} from "lucide-react";
import { MidiaItem } from "../types/followup";

interface MediaManagerProps {
  midias: MidiaItem[];
  onAtualizarMidias: (novasMidias: MidiaItem[]) => void;
}

export function MediaManager({ midias, onAtualizarMidias }: MediaManagerProps) {
  const [linkVideo, setLinkVideo] = useState("");
  const [tituloVideo, setTituloVideo] = useState("");

  function handleUploadImagens(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const novaFoto: MidiaItem = {
            id: `mid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            tipo: "imagem",
            nome: file.name,
            url: reader.result,
            legenda: "",
            incluirNaImpressao: true,
          };
          onAtualizarMidias([...midias, novaFoto]);
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  }

  function handleUploadVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const novoVideo: MidiaItem = {
      id: `vid-${Date.now()}`,
      tipo: "video",
      nome: file.name,
      url: objectUrl,
      legenda: "Vídeo anexado ao processo",
      incluirNaImpressao: true,
    };

    onAtualizarMidias([...midias, novoVideo]);
    e.target.value = "";
  }

  function handleAdicionarLinkVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!linkVideo.trim()) return;

    const novoVideo: MidiaItem = {
      id: `vid-link-${Date.now()}`,
      tipo: "video",
      nome: tituloVideo.trim() || "Vídeo do Processo (Link)",
      url: linkVideo.trim(),
      legenda: tituloVideo.trim() || "Registro em vídeo da operação",
      incluirNaImpressao: true,
    };

    onAtualizarMidias([...midias, novoVideo]);
    setLinkVideo("");
    setTituloVideo("");
  }

  function removerMidia(id: string) {
    onAtualizarMidias(midias.filter((m) => m.id !== id));
  }

  function alternarImpressao(id: string) {
    onAtualizarMidias(
      midias.map((m) =>
        m.id === id ? { ...m, incluirNaImpressao: !m.incluirNaImpressao } : m
      )
    );
  }

  function atualizarLegenda(id: string, legenda: string) {
    onAtualizarMidias(
      midias.map((m) => (m.id === id ? { ...m, legenda } : m))
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition">
          <ImagePlus className="w-4 h-4" />
          <span>Adicionar Fotos</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadImagens}
            className="hidden"
          />
        </label>

        <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold hover:bg-purple-100 transition">
          <Video className="w-4 h-4" />
          <span>Anexar Arquivo de Vídeo</span>
          <input
            type="file"
            accept="video/*"
            onChange={handleUploadVideo}
            className="hidden"
          />
        </label>
      </div>

      <form
        onSubmit={handleAdicionarLinkVideo}
        className="flex flex-col sm:flex-row gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200"
      >
        <input
          type="text"
          value={tituloVideo}
          onChange={(e) => setTituloVideo(e.target.value)}
          placeholder="Título do vídeo (ex.: Carga lacrada)"
          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="url"
          value={linkVideo}
          onChange={(e) => setLinkVideo(e.target.value)}
          placeholder="Cole o link do vídeo (Drive, YouTube, etc.)"
          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700"
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Salvar Link</span>
        </button>
      </form>

      {midias.length === 0 ? (
        <p className="text-xs text-slate-400 italic">
          Nenhuma foto ou vídeo anexado a este processo ainda.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {midias.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-2.5 bg-white flex flex-col justify-between gap-2 ${
                item.incluirNaImpressao
                  ? "border-blue-300 ring-1 ring-blue-100"
                  : "border-slate-200 opacity-80"
              }`}
            >
              <div>
                <div className="relative h-32 w-full rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                  {item.tipo === "imagem" ? (
                    <img
                      src={item.url}
                      alt={item.nome}
                      className="w-full h-full object-cover"
                    />
                  ) : item.url.startsWith("blob:") ? (
                    <video
                      src={item.url}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-3 text-center">
                      <Video className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                      <p className="text-[11px] font-semibold text-slate-700 truncate">
                        {item.nome}
                      </p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-blue-600 underline break-all"
                      >
                        Abrir vídeo
                      </a>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={item.legenda || ""}
                  onChange={(e) => atualizarLegenda(item.id, e.target.value)}
                  placeholder="Legenda para o relatório..."
                  className="mt-2 w-full px-2.5 py-1 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => alternarImpressao(item.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                    item.incluirNaImpressao
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                  title="Definir se aparece no PDF/impressão"
                >
                  {item.incluirNaImpressao ? (
                    <>
                      <Printer className="w-3 h-3" />
                      <span>Vai no PDF</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3" />
                      <span>Oculto no PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => removerMidia(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                  title="Remover mídia"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}