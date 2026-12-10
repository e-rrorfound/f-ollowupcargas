import { LayoutDashboard, Users, Package, Printer, Truck } from "lucide-react";
import { ConfigEmpresa } from "../types/followup";

export type PaginaAtiva = "dashboard" | "clientes" | "processos" | "impressao";

interface SidebarProps {
  paginaAtiva: PaginaAtiva;
  onMudarPagina: (pagina: PaginaAtiva) => void;
  configEmpresa: ConfigEmpresa;
}

export function Sidebar({ paginaAtiva, onMudarPagina, configEmpresa }: SidebarProps) {
  const itensMenu: { id: PaginaAtiva; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "processos", label: "Processos", icon: Package },
    { id: "impressao", label: "Follow-up / PDF & Imagem", icon: Printer },
  ];

  return (
    <aside className="no-print w-64 min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between shrink-0">
      <div>
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div className="overflow-hidden">
            <p className="font-bold text-sm truncate">{configEmpresa.nomeEmpresa}</p>
            <p className="text-[11px] text-blue-400 uppercase tracking-wider font-medium">
              Painel Operacional
            </p>
          </div>
        </div>

        <nav className="p-3 space-y-1.5 mt-2">
          {itensMenu.map((item) => {
            const Icone = item.icon;
            const ativo = paginaAtiva === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onMudarPagina(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  ativo
                    ? "bg-slate-800 text-white border border-slate-700 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icone className={`w-4 h-4 ${ativo ? "text-blue-400" : ""}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
        <p className="font-medium text-slate-200">Operador Logístico</p>
        <p className="mt-0.5 text-[11px] text-slate-500">Gestão de Cargas & Status</p>
      </div>
    </aside>
  );
}