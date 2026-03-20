const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),

  // External links
  openExternal: (url) => ipcRenderer.send('open-external', url),

  // Clientes
  clientes: {
    listar: (filtros) => ipcRenderer.invoke('clientes:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('clientes:buscar', id),
    criar: (dados) => ipcRenderer.invoke('clientes:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('clientes:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('clientes:excluir', id),
  },

  // Veículos
  veiculos: {
    listar: (filtros) => ipcRenderer.invoke('veiculos:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('veiculos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('veiculos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('veiculos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('veiculos:excluir', id),
    previsaoManutencao: (id) => ipcRenderer.invoke('veiculos:previsaoManutencao', id),
  },

  // Manutenções
  manutencoes: {
    listar: (veiculoId) => ipcRenderer.invoke('manutencoes:listar', veiculoId),
    criar: (dados) => ipcRenderer.invoke('manutencoes:criar', dados),
    excluir: (id) => ipcRenderer.invoke('manutencoes:excluir', id),
  },

  // Orçamentos
  orcamentos: {
    listar: (filtros) => ipcRenderer.invoke('orcamentos:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('orcamentos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('orcamentos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('orcamentos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('orcamentos:excluir', id),
    atualizarStatus: (id, status) => ipcRenderer.invoke('orcamentos:atualizarStatus', id, status),
  },

  // Itens do Orçamento
  orcamentoItens: {
    listar: (orcamentoId) => ipcRenderer.invoke('orcamentoItens:listar', orcamentoId),
    criar: (dados) => ipcRenderer.invoke('orcamentoItens:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('orcamentoItens:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('orcamentoItens:excluir', id),
  },

  // Serviços (Ordens de Serviço)
  servicos: {
    listar: (filtros) => ipcRenderer.invoke('servicos:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('servicos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('servicos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('servicos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('servicos:excluir', id),
    atualizarStatus: (id, status) => ipcRenderer.invoke('servicos:atualizarStatus', id, status),
  },

  // Peças
  pecas: {
    listar: (filtros) => ipcRenderer.invoke('pecas:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('pecas:buscar', id),
    criar: (dados) => ipcRenderer.invoke('pecas:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('pecas:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('pecas:excluir', id),
  },

  // Dashboard
  dashboard: {
    metricas: () => ipcRenderer.invoke('dashboard:metricas'),
    atividadesRecentes: () => ipcRenderer.invoke('dashboard:atividadesRecentes'),
    metricasMensais: () => ipcRenderer.invoke('dashboard:metricasMensais'),
  },

  // Custos
  custos: {
    listar: (filtros) => ipcRenderer.invoke('custos:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('custos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('custos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('custos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('custos:excluir', id),
    relatorio: () => ipcRenderer.invoke('custos:relatorio'),
    marcarStatus: (id, status) => ipcRenderer.invoke('custos:marcarStatus', id, status),
    historicoMensal: () => ipcRenderer.invoke('custos:historicoMensal'),
    excluirPorMeta: (metaId) => ipcRenderer.invoke('custos:excluirPorMeta', metaId),
    excluirPorGrupo: (grupoId) => ipcRenderer.invoke('custos:excluirPorGrupo', grupoId),
    getGrupoInfo: (grupoId) => ipcRenderer.invoke('custos:getGrupoInfo', grupoId),
    marcarStatusGrupo: (grupoId, status, qtd) => ipcRenderer.invoke('custos:marcarStatusGrupo', grupoId, status, qtd),
    restaurar: (id) => ipcRenderer.invoke('custos:restaurar', id),
    restaurarGrupo: (grupoId) => ipcRenderer.invoke('custos:restaurarGrupo', grupoId),
  },

  // Custos Fixos
  custosFixos: {
    listar: () => ipcRenderer.invoke('custosFixos:listar'),
    criar: (dados) => ipcRenderer.invoke('custosFixos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('custosFixos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('custosFixos:excluir', id),
  },

  // Eventos / Agenda
  eventos: {
    listar: (filtros) => ipcRenderer.invoke('eventos:listar', filtros),
    criar: (dados) => ipcRenderer.invoke('eventos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('eventos:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('eventos:excluir', id),
    proximos: (minutos) => ipcRenderer.invoke('eventos:proximos', minutos),
    marcarNotificado: (id) => ipcRenderer.invoke('eventos:marcarNotificado', id),
  },

  // Metas
  metas: {
    listar: () => ipcRenderer.invoke('metas:listar'),
    criar: (dados) => ipcRenderer.invoke('metas:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('metas:atualizar', id, dados),
    excluir: (id) => ipcRenderer.invoke('metas:excluir', id),
    saldo: () => ipcRenderer.invoke('metas:saldo'),
  }
});
