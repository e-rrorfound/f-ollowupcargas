import { useState } from "react";
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Printer,
} from "lucide-react";
import { ClienteFollowUp } from "../types/followup";
import { Topbar } from "../components/Topbar";
import { ClientModal } from "../components/ClientModal";

interface ClientsPageProps {
  clientes: ClienteFollowUp[];
  onAtualizarClientes: (novosClientes: ClienteFollowUp[]) => void;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
  onIrParaProcessos: () => void;
}

export function ClientsPage({
  clientes,
  onAtualizarClientes,
  onAbrirImpressaoProcesso,
  onIrParaProcessos,
}: ClientsPageProps) {
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEdicao, setClienteEdicao] = useState<ClienteFollowUp | null>(
    null
  );
  // Guarda qual processo está selecionado/visível para cada cliente
  const [processoVisivelPorCliente, setProcessoVisivelPorCliente] = useState<
    Record<string, string>
  >({});

  const clientesFiltrados = clientes.filter(
    (c) =>
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.empresaOuDocumento.toLowerCase().includes(busca.toLowerCase())
  );

  function handleSalvarCliente(clienteSalvo: ClienteFollowUp) {
    const existe = clientes.some((c) => c.id === clienteSalvo.id);
    if (existe) {
      onAtualizarClientes(
        clientes.map((c) => (c.id === clienteSalvo.id ? clienteSalvo : c))
      );
    } else {
      onAtualizarClientes([...clientes, clienteSalvo]);
    }
  }

  function handleExcluirCliente(clienteId: string) {
    if (!window.confirm("Deseja remover este cliente e todos os seus processos?")) {
      return;
    }
    onAtualizarClientes(clientes.filter((c) => c.id !== clienteId));
  }

  function handleSelecionarProcesso(clienteId: string, processoId: string) {
    setProcessoVisivelPorCliente((prev) => ({
      ...prev,
      [clienteId]: processoId,
    }));
  }

  return (
    <div className="space-y-6">
      <Topbar
        titulo="Clientes"
        subtitulo="Informações básicas dos clientes e lista suspensa para consultar o histórico de cada processo."
        acaoDireita={
          <button
            type="button"
            onClick={() => {
              setClienteEdicao(null);
              setModalAberto(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Cliente</span>
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cliente ou empresa..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {clientesFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Nenhum cliente encontrado.
        </div>
      ) : (
        <div className="space-y-4">
          {clientesFiltrados.map((cliente) => {
            const processoIdSelecionado =
              processoVisivelPorCliente[cliente.id] || "";
            const processoAberto = cliente.processos.find(
              (p) => p.id === processoIdSelecionado
            );

            return (
              <div
                key={cliente.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                {/* Linha principal: Informações básicas do cliente em frente à lista suspensa de processos */}
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-slate-900">
                        {cliente.nome}
                      </h2>
                      <span className="text-xs text-slate-500">
                        • {cliente.empresaOuDocumento}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Contato: {cliente.contato}
                      {cliente.email ? ` • ${cliente.email}` : ""}
                      {cliente.endereco ? ` • ${cliente.endereco}` : ""}
                    </p>
                  </div>

                  {/* Lista suspensa de processos ao lado das informações do cliente */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Processos de ${cliente.nome}`}
                      value={processoIdSelecionado}
                      onChange={(e) =>
                        handleSelecionarProcesso(cliente.id, e.target.value)
                      }
                      className="min-w-[240px] px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">
                        {cliente.processos.length > 0
                          ? `Processos (${cliente.processos.length}) — selecione para ver`
                          : "Nenhum processo vinculado"}
                      </option>
                      {cliente.processos.map((proc) => (
                        <option key={proc.id} value={proc.id}>
                          {proc.codigo} — {proc.titulo} ({proc.statusAtual})
                        </option>
                      ))}
                    </select>

                    {processoAberto && (
                      <button
                        type="button"
                        onClick={() => handleSelecionarProcesso(cliente.id, "")}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        title="Ocultar histórico"
                      >
                        <ChevronUp className="w-4 h-4" />
                        <span>Ocultar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setClienteEdicao(cliente);
                        setModalAberto(true);
                      }}
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      title="Editar cliente"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExcluirCliente(cliente.id)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50"
                      title="Excluir cliente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Detalhes e histórico exibidos APENAS quando um processo é selecionado na lista suspensa */}
                {processoAberto && (
                  <div className="pt-4 border-t border-slate-100 bg-slate-50/70 rounded-xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                            {processoAberto.codigo}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {processoAberto.titulo}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">
                            {processoAberto.statusAtual}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 mt-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{processoAberto.origem}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span>{processoAberto.destino}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onIrParaProcessos}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span>Editar / Mídias</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAbrirImpressaoProcesso(
                              cliente.id,
                              processoAberto.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF / Imagem</span>
                        </button>
                      </div>
                    </div>

                    {/* Histórico do processo selecionado */}
                    <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
                      {processoAberto.historicoStatus.map((ev) => (
                        <div
                          key={ev.id}
                          className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-800 mr-2">
                              [{ev.status}]
                            </span>
                            <span className="text-slate-600">
                              {ev.observacao}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-slate-400 shrink-0">
                            {ev.dataHora}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ClientModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvar={handleSalvarCliente}
        clienteEdicao={clienteEdicao}
      />
    </div>
  );
}