import { ReactNode } from "react";
import { TemaApp } from "../App";

interface TopbarProps {
  titulo: string;
  subtitulo?: string;
  acaoDireita?: ReactNode;
  tema?: TemaApp;
}

export function Topbar({
  titulo,
  subtitulo,
  acaoDireita,
  tema = "claro",
}: TopbarProps) {
  const isEscuro = tema === "escuro";

  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1
          className={`text-2xl font-extrabold tracking-tight ${
            isEscuro ? "text-[#F5F7F9]" : "text-[#1B1C1C]"
          }`}
        >
          {titulo}
        </h1>
        {subtitulo && (
          <p
            className={`mt-1 text-sm ${
              isEscuro ? "text-[#C4C9CC]" : "text-[#4D4F50]"
            }`}
          >
            {subtitulo}
          </p>
        )}
      </div>

      {acaoDireita && <div className="shrink-0">{acaoDireita}</div>}
    </header>
  );
}