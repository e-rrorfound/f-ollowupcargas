import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ClienteFollowUp, ConfigEmpresa } from "./types/followup";
import { clientesIniciais, configEmpresaInicial } from "./data/mockData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { Sidebar, PaginaAtiva } from "./components/Sidebar";
import { DashboardPage } from "./pages/DashboardPage";
import { ClientsPage } from "./pages/ClientsPage";
import { ProcessesPage } from "./pages/ProcessesPage";
import { PrintFollowUpPage } from "./pages/PrintFollowUpPage";

export type TemaApp = "claro" | "escuro";

export default function App() {
  const [clientes, setClientes] = useLocalStorage<ClienteFollowUp[]>(
    "followup_cargas_clientes_v1",
    clientesIniciais
  );

  const [configEmpresa, setConfigEmpresa] = useLocalStorage<ConfigEmpresa>(
    "followup_cargas_empresa_v2",
    configEmpresaInicial
  );

  const [paginaAtiva, setPaginaAtiva] = useLocalStorage<PaginaAtiva>(
    "followup_cargas_pagina_ativa",
    "dashboard"
  );

  const [selecaoImpressao, setSelecaoImpressao] = useLocalStorage<{
    clienteId?: string;
    processoId?: string;
  }>("followup_cargas_selecao_impressao", {});

  const [tema, setTema] = useLocalStorage<TemaApp>(
    "followup_cargas_tema_v1",
    "claro"
  );

  const [menuMobileAberto, setMenuMobileAberto] = useState(false);

  function handleAbrirImpressaoProcesso(clienteId: string, processoId: string) {
    setSelecaoImpressao({ clienteId, processoId });
    setPaginaAtiva("impressao");
    setMenuMobileAberto(false);
  }

  function handleMudarPaginaMobile(pagina: PaginaAtiva) {
    setPaginaAtiva(pagina);
    setMenuMobileAberto(false);
  }

  function handleAlternarTema() {
    setTema((prev) => (prev === "claro" ? "escuro" : "claro"));
  }

  const isEscuro = tema === "escuro";
  const srcLogoMobile = configEmpresa.logoUrl || "/of-alpha.png";

  return (
    <div
      className={`min-h-screen flex flex-col md:flex-row transition-colors duration-200 overflow-x-clip ${
        isEscuro
          ? "bg-[#1B1C1C] text-[#F5F7F9]"
          : "bg-[#F5F7F9] text-[#1B1C1C]"
      }`}
    >
      {/* Topo exclusivo para mobile com marca, painel e botão de tracinhos */}
      <header className="md:hidden no-print sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1B1C1C] text-white border-b border-[#4D4F50]/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={srcLogoMobile}
            alt={configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"}
            className="h-6 w-auto object-contain shrink-0"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied) return;
              img.dataset.fallbackApplied = "1";
              img.src = "/of-alpha.png";
            }}
          />
          <div className="leading-tight min-w-0">
            <p className="font-bold text-xs truncate text-[#F5F7F9]">
              {configEmpresa.nomeEmpresa || "Alpha Comércio Exterior"}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-[#F0000C] font-semibold truncate">
              Painel Operacional
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuMobileAberto((prev) => !prev)}
          aria-label={menuMobileAberto ? "Fechar menu" : "Abrir menu"}
          className="p-2 rounded-lg bg-[#2B2D2E] hover:bg-[#4D4F50]/60 text-white border border-[#4D4F50]/70 transition shrink-0"
        >
          {menuMobileAberto ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </header>

      <Sidebar
        paginaAtiva={paginaAtiva}
        onMudarPagina={handleMudarPaginaMobile}
        configEmpresa={configEmpresa}
        tema={tema}
        onAlternarTema={handleAlternarTema}
        abertoMobile={menuMobileAberto}
        onFecharMobile={() => setMenuMobileAberto(false)}
      />

      <main className="flex-1 min-w-0 w-full p-3 sm:p-6 md:p-8 print:p-0">
        <div className="max-w-6xl mx-auto min-w-0">
          {paginaAtiva === "dashboard" && (
            <DashboardPage
              clientes={clientes}
              tema={tema}
              onAbrirImpressaoProcesso={handleAbrirImpressaoProcesso}
              onIrParaClientes={() => handleMudarPaginaMobile("clientes")}
            />
          )}

          {paginaAtiva === "clientes" && (
            <ClientsPage
              clientes={clientes}
              onAtualizarClientes={setClientes}
              onAbrirImpressaoProcesso={handleAbrirImpressaoProcesso}
              onIrParaProcessos={() => handleMudarPaginaMobile("processos")}
            />
          )}

          {paginaAtiva === "processos" && (
            <ProcessesPage
              clientes={clientes}
              onAtualizarClientes={setClientes}
              onAbrirImpressaoProcesso={handleAbrirImpressaoProcesso}
            />
          )}

          {paginaAtiva === "impressao" && (
            <PrintFollowUpPage
              clientes={clientes}
              configEmpresa={configEmpresa}
              onAtualizarConfigEmpresa={setConfigEmpresa}
              clienteInicialId={selecaoImpressao.clienteId}
              processoInicialId={selecaoImpressao.processoId}
            />
          )}
        </div>
      </main>
    </div>
  );
}