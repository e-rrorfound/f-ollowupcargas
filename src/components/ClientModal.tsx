import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { ClienteFollowUp } from "../types/followup";

interface ClientModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (cliente: ClienteFollowUp) => void;
  clienteEdicao?: ClienteFollowUp | null;
}

export function ClientModal({
  aberto,
  onFechar,
  onSalvar,
  clienteEdicao,
}: ClientModalProps) {
  const [nome, setNome] = useState("");
  const [empresaOuDocumento, setEmpresaOuDocumento] = useState("");
  const [contato, setContato] = useState("");
  const [email, setEmail] = useState("");
  const [endereco, setEndereco] = useState("");

  useEffect(() => {
    if (clienteEdicao) {
      setNome(clienteEdicao.nome);
      setEmpresaOuDocumento(clienteEdicao.empresaOuDocumento);
      setContato(clienteEdicao.contato);
      setEmail(clienteEdicao.email || "");
      setEndereco(clienteEdicao.endereco || "");
    } else {
      setNome("");
      setEmpresaOuDocumento("");
      setContato("");
      setEmail("");
      setEndereco("");
    }
  }, [clienteEdicao, aberto]);

  if (!aberto) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !contato.trim()) return;

    const clienteSalvo: ClienteFollowUp = {
      id: clienteEdicao ? clienteEdicao.id : `cli-${Date.now()}`,
      nome: nome.trim(),
      empresaOuDocumento: empresaOuDocumento.trim() || "Não informado",
      contato: contato.trim(),
      email: email.trim() || undefined,
      endereco: endereco.trim() || undefined,
      processos: clienteEdicao ? clienteEdicao.processos : [],
    };

    onSalvar(clienteSalvo);
    onFechar();
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            {clienteEdicao ? "Editar Cliente" : "Novo Cliente"}
          </h2>
          <button
            type="button"
            onClick={onFechar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Nome do Cliente / Responsável *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: João Silva"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Empresa / CNPJ ou CPF
            </label>
            <input
              type="text"
              value={empresaOuDocumento}
              onChange={(e) => setEmpresaOuDocumento(e.target.value)}
              placeholder="Ex.: Silva Indústria • CNPJ 12.345.678/0001-90"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Telefone / WhatsApp *
              </label>
              <input
                type="text"
                required
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                placeholder="(27) 99999-1111"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cliente@empresa.com.br"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Endereço
            </label>
            <input
              type="text"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Rua, número, cidade - UF"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Salvar Cliente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}