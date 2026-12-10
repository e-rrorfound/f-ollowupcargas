import React from "react";

interface TopbarProps {
  titulo: string;
  subtitulo: string;
  acaoDireita?: React.ReactNode;
}

export function Topbar({ titulo, subtitulo, acaoDireita }: TopbarProps) {
  return (
    <header className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{subtitulo}</p>
      </div>
      {acaoDireita ? <div className="flex items-center gap-2">{acaoDireita}</div> : null}
    </header>
  );
}