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

  function handleAbrirImpressaoProcesso(clienteId: string, processoId: string) {
    setSelecaoImpressao({ clienteId, processoId });
    setPaginaAtiva("impressao");
  }

  function handleAlternarTema() {
    setTema((prev) => (prev === "claro" ? "escuro" : "claro"));
  }

  const isEscuro = tema === "escuro";

  return (
    <div
      className={`min-h-screen flex transition-colors duration-200 ${
        isEscuro
          ? "bg-[#1B1C1C] text-[#F5F7F9]"
          : "bg-[#F5F7F9] text-[#1B1C1C]"
      }`}
    >
      <Sidebar
        paginaAtiva={paginaAtiva}
        onMudarPagina={setPaginaAtiva}
        configEmpresa={configEmpresa}
        tema={tema}
        onAlternarTema={handleAlternarTema}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-8">
        <div className="max-w-6xl mx-auto">
          {paginaAtiva === "dashboard" && (
            <DashboardPage
              clientes={clientes}
              tema={tema}
              onAbrirImpressaoProcesso={handleAbrirImpressaoProcesso}
              onIrParaClientes={() => setPaginaAtiva("clientes")}
            />
          )}

          {paginaAtiva === "clientes" && (
            <ClientsPage
              clientes={clientes}
              onAtualizarClientes={setClientes}
              onAbrirImpressaoProcesso={handleAbrirImpressaoProcesso}
              onIrParaProcessos={() => setPaginaAtiva("processos")}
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