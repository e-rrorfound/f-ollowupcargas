import { useState } from "react";
import { ClienteFollowUp, ConfigEmpresa } from "./types/followup";
import { clientesIniciais, configEmpresaInicial } from "./data/mockData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { Sidebar, PaginaAtiva } from "./components/Sidebar";
import { DashboardPage } from "./pages/DashboardPage";
import { ClientsPage } from "./pages/ClientsPage";
import { ProcessesPage } from "./pages/ProcessesPage";
import { PrintFollowUpPage } from "./pages/PrintFollowUpPage";

export default function App() {
  const [clientes, setClientes] = useLocalStorage<ClienteFollowUp[]>(
    "followup_cargas_clientes_v1",
    clientesIniciais
  );

  const [configEmpresa, setConfigEmpresa] = useLocalStorage<ConfigEmpresa>(
    "followup_cargas_empresa_v1",
    configEmpresaInicial
  );

  const [paginaAtiva, setPaginaAtiva] = useState<PaginaAtiva>("dashboard");
  const [selecaoImpressao, setSelecaoImpressao] = useState<{
    clienteId?: string;
    processoId?: string;
  }>({});

  function handleAbrirImpressaoProcesso(clienteId: string, processoId: string) {
    setSelecaoImpressao({ clienteId, processoId });
    setPaginaAtiva("impressao");
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        paginaAtiva={paginaAtiva}
        onMudarPagina={setPaginaAtiva}
        configEmpresa={configEmpresa}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-8">
        <div className="max-w-6xl mx-auto">
          {paginaAtiva === "dashboard" && (
            <DashboardPage
              clientes={clientes}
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