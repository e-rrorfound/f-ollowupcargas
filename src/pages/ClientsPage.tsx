import { useEffect, useState } from "react";
import { UserPlus, Search, Pencil, Trash2, Printer, X } from "lucide-react";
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

type FiltroClienteBasico = "TODOS" | "COM_PROCESSOS" | "SEM_PROCESSOS";

const POR_PAGINA = 15;

const botaoIcone =
  "p-2 rounded-xl border border-[#C4C9CC] text-[#4D4F50] hover:text-[#1B1C1C] hover:bg-[#F5F7F9] transition";
const botaoSecundario =
  "px-3 py-2 rounded-xl border border-[#C4C9CC] bg-white text-xs font-semibold text-[#1B1C1C] hover:bg-[#F5F7F9] disabled:opacity-40 disabled:cursor-not-allowed transition";
const campo =
  "rounded-xl border border-[#C4C9CC] bg-white text-[#1B1C1C] focus:outline-none focus:ring-2 focus:ring-[#F0000C]";

export function ClientsPage({
  clientes,
  tema = "claro",
  onAtualizarClientes,
  onAbrirImpressaoProcesso,
  onIrParaProcessos,
}: ClientsPageProps) {
  const [busca, setBusca] = useState("");
  const [filtroCliente, setFiltroCliente] =
    useState<FiltroClienteBasico>("TODOS");
  const [pagina, setPagina] = useState(1);
  const [clienteAbertoId, setClienteAbertoId] = useState<string | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEdicao, setClienteEdicao] = useState<ClienteFollowUp | null>(
    null
  );

  const termoBusca = busca.trim().toLowerCase();

  const clientesFiltrados = clientes.filter((c) => {
    if (filtroCliente === "COM_PROCESSOS" && c.processos.length === 0)
      return false;
    if (filtroCliente === "SEM_PROCESSOS" && c.processos.length > 0)
      return false;

    return [c.nome, c.empresaOuDocumento, c.contato, c.email, c.endereco]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(termoBusca);
  });

  const totalPaginas = Math.max(
    1,
    Math.ceil(clientesFiltrados.length / POR_PAGINA)
  );
  const paginaAtual = Math.min(pagina, totalPaginas);
  const clientesDaPagina = clientesFiltrados.slice(
    (paginaAtual - 1) * POR_PAGINA,
    paginaAtual * POR_PAGINA
  );
  const clienteAberto = clientes.find((c) => c.id === clienteAbertoId);
  const temFiltroAtivo = termoBusca.length > 0 || filtroCliente !== "TODOS";

  useEffect(() => {
    if (!clienteAbertoId) return;
    const fecharComEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setClienteAbertoId(null);
    };
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [clienteAbertoId]);

  function abrirModal(cliente: ClienteFollowUp | null) {
    setClienteAbertoId(null);
    setClienteEdicao(cliente);
    setModalAberto(true);
  }

  function handleSalvarCliente(clienteSalvo: ClienteFollowUp) {
    const existe = clientes.some((c) => c.id === clienteSalvo.id);
    onAtualizarClientes(
      existe
        ? clientes.map((c) => (c.id === clienteSalvo.id ? clienteSalvo : c))
        : [...clientes, clienteSalvo]
    );
  }

  function handleExcluirCliente(clienteId: string) {
    if (
      !window.confirm("Deseja remover este cliente e todos os seus processos?")
    ) {
      return;
    }
    onAtualizarClientes(clientes.filter((c) => c.id !== clienteId));
    setClienteAbertoId(null);
  }

  return (
    <div className="space-y-6">
      <Topbar
        titulo="Clientes"
        subtitulo="Clique em um cliente para ver os dados e os processos."
        tema={tema}
        acaoDireita={
          <button
            type="button"
            onClick={() => abrirModal(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1C1C] text-[#F5F7F9] text-sm font-semibold hover:bg-[#F0000C] transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Cliente</span>
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4D4F50] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Buscar clientes"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar por nome, empresa, documento, contato ou e-mail..."
            className={`${campo} w-full pl-10 pr-4 py-2.5 text-sm`}
          />
        </div>
        <select
          aria-label="Filtrar clientes"
          value={filtroCliente}
          onChange={(e) => {
            setFiltroCliente(e.target.value as FiltroClienteBasico);
            setPagina(1);
          }}
          className={`${campo} px-3.5 py-2.5 text-xs font-semibold`}
        >
          <option value="TODOS">Todos os clientes</option>
          <option value="COM_PROCESSOS">Com processos</option>
          <option value="SEM_PROCESSOS">Sem processos</option>
        </select>
        {temFiltroAtivo && (
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setFiltroCliente("TODOS");
              setPagina(1);
            }}
            className="text-xs font-semibold text-[#F0000C] hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#C4C9CC]/70 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-[#F5F7F9] text-xs text-[#4D4F50]">
            <tr>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-4 py-3">Contato</th>
              <th className="px-4 py-3 text-center">Processos</th>
              <th className="px-5 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C4C9CC]/50">
            {clientesDaPagina.map((cliente) => (
              <tr
                key={cliente.id}
                onClick={() => setClienteAbertoId(cliente.id)}
                className="cursor-pointer hover:bg-[#F5F7F9]"
              >
                <td className="px-5 py-3">
                  <button
                    type="button"
                    className="font-bold text-[#1B1C1C] text-left hover:underline"
                  >
                    {cliente.nome}
                  </button>
                  <p className="text-xs text-[#4D4F50]">
                    {cliente.empresaOuDocumento}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-[#4D4F50]">
                  <p>{cliente.contato}</p>
                  <p>{cliente.email}</p>
                </td>
                <td className="px-4 py-3 text-center font-semibold text-[#1B1C1C]">
                  {cliente.processos.length}
                </td>
                <td
                  className="px-5 py-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => abrirModal(cliente)}
                      className={botaoIcone}
                      aria-label={`Editar ${cliente.nome}`}
                      title="Editar cliente"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExcluirCliente(cliente.id)}
                      className={botaoIcone}
                      aria-label={`Excluir ${cliente.nome}`}
                      title="Excluir cliente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clientesFiltrados.length === 0 && (
          <p className="p-10 text-center text-sm text-[#4D4F50]">
            Nenhum cliente encontrado.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#4D4F50]">
        <span>
          {clientesFiltrados.length} clientes, página {paginaAtual} de{" "}
          {totalPaginas}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={paginaAtual === 1}
            onClick={() => setPagina(paginaAtual - 1)}
            className={botaoSecundario}
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPagina(paginaAtual + 1)}
            className={botaoSecundario}
          >
            Próxima
          </button>
        </div>
      </div>

      {clienteAberto && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex justify-end !mt-0"
          onClick={() => setClienteAbertoId(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={clienteAberto.nome}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full overflow-y-auto bg-white p-5 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1B1C1C]">
                  {clienteAberto.nome}
                </h2>
                <p className="text-xs text-[#4D4F50]">
                  {clienteAberto.empresaOuDocumento}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setClienteAbertoId(null)}
                className={botaoIcone}
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm text-[#4D4F50] space-y-1">
              <p>{clienteAberto.contato}</p>
              <p className="break-all">{clienteAberto.email}</p>
              <p>{clienteAberto.endereco}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => abrirModal(clienteAberto)}
                className={botaoSecundario}
              >
                Editar cliente
              </button>
              <button
                type="button"
                onClick={onIrParaProcessos}
                className={botaoSecundario}
              >
                Ir para Processos
              </button>
            </div>

            <h3 className="text-sm font-bold text-[#1B1C1C]">
              Processos ({clienteAberto.processos.length})
            </h3>

            {clienteAberto.processos.map((proc) => (
              <div
                key={proc.id}
                className="rounded-xl border border-[#C4C9CC]/70 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#1B1C1C]">
                    {proc.codigo}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full border border-[#C4C9CC] font-semibold text-[#1B1C1C]">
                    {proc.statusAtual}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#1B1C1C]">
                  {proc.titulo}
                </p>
                <p className="text-xs text-[#4D4F50]">
                  {proc.origem} → {proc.destino}
                </p>

                <details className="text-xs text-[#4D4F50]">
                  <summary className="cursor-pointer font-semibold">
                    Histórico ({proc.historicoStatus.length})
                  </summary>
                  <ul className="mt-2 space-y-2">
                    {proc.historicoStatus.map((ev) => (
                      <li key={ev.id}>
                        <strong className="text-[#1B1C1C]">{ev.status}</strong>{" "}
                        {ev.observacao}
                        <span className="block font-mono text-[11px]">
                          {ev.dataHora}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>

                <button
                  type="button"
                  onClick={() =>
                    onAbrirImpressaoProcesso(clienteAberto.id, proc.id)
                  }
                  className={`${botaoSecundario} inline-flex items-center gap-1.5`}
                >
                  <Printer className="w-3.5 h-3.5" />
                  PDF / Imagem
                </button>
              </div>
            ))}
          </aside>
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
