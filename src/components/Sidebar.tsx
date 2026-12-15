import { LayoutDashboard, Users, Package, Printer, Sun, Moon, X } from "lucide-react";
import { ConfigEmpresa } from "../types/followup";
import { TemaApp } from "../App";

export type PaginaAtiva = "dashboard" | "clientes" | "processos" | "impressao";

interface SidebarProps {
  paginaAtiva: PaginaAtiva;
  onMudarPagina: (pagina: PaginaAtiva) => void;
  configEmpresa: ConfigEmpresa;
  tema: TemaApp;
  onAlternarTema: () => void;
  abertoMobile?: boolean;
  onFecharMobile?: () => void;
}

export function Sidebar({
  paginaAtiva,
  onMudarPagina,
  configEmpresa,
  tema,
  onAlternarTema,
  abertoMobile = false,
  onFecharMobile,
}: SidebarProps) {
  const itensMenu: { id: PaginaAtiva; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "processos", label: "Processos", icon: Package },
    { id: "impressao", label: "Follow-up / PDF & Imagem", icon: Printer },
  ];

  const srcLogoSidebar = configEmpresa.logoUrl || "/of-alpha.png";
  const isEscuro = tema === "escuro";

  return (
    <>
      {/* Fundo escuro atrás do menu ao abrir no celular */}
      {abertoMobile && (
        <div
          onClick={onFecharMobile}
          aria-hidden="true"
          className="fixed inset-0 bg-black/60 z-40 md:hidden no-print"
        />
      )}

      <aside
        className={`no-print fixed md:sticky top-0 left-0 z-50 md:z-auto w-64 h-screen overflow-y-auto bg-[#1B1C1C] text-[#F5F7F9] flex flex-col justify-between shrink-0 border-r border-[#4D4F50]/40 transition-transform duration-200 ease-out ${
          abertoMobile ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          <div className="p-4 md:p-5 border-b border-[#4D4F50]/40 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={srcLogoSidebar}
                  alt={configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.dataset.fallbackApplied) return;
                    img.dataset.fallbackApplied = "1";
                    img.src = "/of-alpha.png";
                  }}
                />
              </div>
              <div className="min-w-0 overflow-hidden">
                <p className="font-bold text-xs leading-snug truncate text-[#F5F7F9]">
                  {configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"}
                </p>
                <p className="text-[11px] text-[#F0000C] uppercase tracking-wider font-semibold">
                  Painel Operacional
                </p>
              </div>
            </div>

            {onFecharMobile && (
              <button
                type="button"
                onClick={onFecharMobile}
                aria-label="Fechar menu"
                className="md:hidden p-1.5 rounded-lg text-[#C4C9CC] hover:text-white hover:bg-white/10 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className="p-3 space-y-1.5 mt-2">
            {itensMenu.map((item) => {
              const Icone = item.icon;
              const ativo = paginaAtiva === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMudarPagina(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-left transition ${
                    ativo
                      ? "bg-[#2B2D2E] text-[#F5F7F9] border border-[#4D4F50] shadow-sm"
                      : "text-[#C4C9CC] hover:text-[#F5F7F9] hover:bg-[#4D4F50]/30"
                  }`}
                >
                  <Icone className={`w-4 h-4 shrink-0 ${ativo ? "text-[#F0000C]" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#4D4F50]/40 space-y-3">
          <button
            type="button"
            onClick={onAlternarTema}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2B2D2E] hover:bg-[#4D4F50]/60 text-[#F5F7F9] border border-[#4D4F50]/70 transition"
          >
            <span className="flex items-center gap-2">
              {isEscuro ? (
                <Sun className="w-4 h-4 text-[#F0000C]" />
              ) : (
                <Moon className="w-4 h-4 text-[#C4C9CC]" />
              )}
              <span>{isEscuro ? "Modo Claro" : "Modo Escuro"}</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#C4C9CC]">
              {isEscuro ? "Claro" : "Escuro"}
            </span>
          </button>

          <div className="text-xs text-[#C4C9CC]">
            <p className="font-medium text-[#F5F7F9]">Operador Logístico</p>
            <p className="mt-0.5 text-[11px] text-[#C4C9CC]/70">Gestão de Cargas & Status</p>
          </div>
        </div>
      </aside>
    </>
  );
}