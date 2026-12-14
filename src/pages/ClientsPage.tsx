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
import { TemaApp } from "../App";

interface ClientsPageProps {
  clientes: ClienteFollowUp[];
  tema?: TemaApp;
  onAtualizarClientes: (novosClientes: ClienteFollowUp[]) => void;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
  onIrParaProcessos: () => void;
}

export function ClientsPage({
  clientes,
  tema = "claro",
  onAtualizarClientes,
  onAbrirImpressaoProcesso,
  onIrParaProcessos,
}: ClientsPageProps) {
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEdicao, setClienteEdicao] = useState<ClienteFollowUp | null>(
    null
  );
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
        tema={tema}
        acaoDireita={
          <button
            type="button"
            onClick={() => {
              setClienteEdicao(null);
              setModalAberto(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1C1C] text-[#F5F7F9] text-sm font-semibold hover:bg-[#F0000C] transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Cliente</span>
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#4D4F50] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cliente ou empresa..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C4C9CC] bg-white text-sm text-[#1B1C1C] placeholder:text-[#4D4F50]/60 focus:outline-none focus:ring-2 focus:ring-[#F0000C]"
        />
      </div>

      {clientesFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C4C9CC]/70 p-10 text-center text-sm text-[#4D4F50]">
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
                className="bg-white rounded-2xl border border-[#C4C9CC]/70 p-5 space-y-4"
              >
                {/* Linha principal: Informações básicas do cliente em frente à lista suspensa de processos */}
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-[#1B1C1C]">
                        {cliente.nome}
                      </h2>
                      <span className="text-xs text-[#4D4F50]">
                        — {cliente.empresaOuDocumento}
                      </span>
                    </div>
                    <p className="text-xs text-[#4D4F50]">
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
                      className="min-w-[240px] px-3.5 py-2 rounded-xl border border-[#C4C9CC] bg-[#F5F7F9] text-sm font-medium text-[#1B1C1C] focus:outline-none focus:ring-2 focus:ring-[#F0000C]"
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
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#C4C9CC] text-xs font-semibold text-[#4D4F50] hover:bg-[#F5F7F9] hover:text-[#1B1C1C] transition"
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
                      className="p-2 rounded-xl border border-[#C4C9CC] text-[#4D4F50] hover:text-[#1B1C1C] hover:bg-[#F5F7F9] transition"
                      title="Editar cliente"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExcluirCliente(cliente.id)}
                      className="p-2 rounded-xl border border-[#C4C9CC] text-[#4D4F50] hover:text-[#F0000C] hover:bg-[#F0000C]/10 transition"
                      title="Excluir cliente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Detalhes e histórico exibidos APENAS quando um processo é selecionado na lista suspensa */}
                {processoAberto && (
                  <div className="pt-4 border-t border-[#C4C9CC]/60 bg-[#F5F7F9] rounded-xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-white border border-[#C4C9CC] text-[#1B1C1C]">
                            {processoAberto.codigo}
                          </span>
                          <h3 className="text-sm font-bold text-[#1B1C1C]">
                            {processoAberto.titulo}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-[#C4C9CC] text-[#1B1C1C]">
                            {processoAberto.statusAtual}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#4D4F50] mt-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#4D4F50]" />
                          <span>{processoAberto.origem}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#4D4F50]" />
                          <span>{processoAberto.destino}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onIrParaProcessos}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#C4C9CC] bg-white text-xs font-semibold text-[#1B1C1C] hover:bg-[#C4C9CC]/25 transition"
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
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B1C1C] text-[#F5F7F9] text-xs font-semibold hover:bg-[#F0000C] transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF / Imagem</span>
                        </button>
                      </div>
                    </div>

                    {/* Histórico do processo selecionado */}
                    <div className="bg-white rounded-xl border border-[#C4C9CC]/70 divide-y divide-[#C4C9CC]/50">
                      {processoAberto.historicoStatus.map((ev) => (
                        <div
                          key={ev.id}
                          className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#1B1C1C] mr-2">
                              [{ev.status}]
                            </span>
                            <span className="text-[#4D4F50]">
                              {ev.observacao}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-[#4D4F50]/80 shrink-0">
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