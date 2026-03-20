const electron = require('electron');
const { app, BrowserWindow, ipcMain, Notification, shell } = typeof electron === 'string' ? { app: undefined } : electron;

if (!app) {
    console.error('Electron API not found. If this is running in Node, that is expected. If this is running in Electron, check your module resolution.');
    // In some environments, we might need a different way to get the API
}

const path = require('path');
const Database = require('./database');

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    frame: false,
    backgroundColor: '#0a0e1a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.maximize();
}

app.whenReady().then(() => {
  db = new Database(app.getPath('userData'));
  createWindow();

  // Check for upcoming events every 5 minutes
  setInterval(async () => {
    try {
      const eventos = db.getEventosProximos(30);
      for (const evento of eventos) {
        new Notification({
          title: '🔧 Lembrete - Sistema Oficina',
          body: `${evento.titulo} começa em breve!`
        }).show();
        db.marcarEventoNotificado(evento.id);
      }
    } catch (e) {
      console.error('Error checking events:', e);
    }
  }, 5 * 60 * 1000);
});

app.on('window-all-closed', () => {
  if (db) db.close();
  app.quit();
});

// ============ WINDOW CONTROLS ============
ipcMain.on('window-minimize', () => mainWindow.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('window-close', () => mainWindow.close());
ipcMain.on('open-external', (_, url) => shell.openExternal(url));

// ============ CLIENTES ============
ipcMain.handle('clientes:listar', (_, filtros) => db.listarClientes(filtros));
ipcMain.handle('clientes:buscar', (_, id) => db.buscarCliente(id));
ipcMain.handle('clientes:criar', (_, dados) => db.criarCliente(dados));
ipcMain.handle('clientes:atualizar', (_, id, dados) => db.atualizarCliente(id, dados));
ipcMain.handle('clientes:excluir', (_, id) => db.excluirCliente(id));

// ============ VEÍCULOS ============
ipcMain.handle('veiculos:listar', (_, filtros) => db.listarVeiculos(filtros));
ipcMain.handle('veiculos:buscar', (_, id) => db.buscarVeiculo(id));
ipcMain.handle('veiculos:criar', (_, dados) => db.criarVeiculo(dados));
ipcMain.handle('veiculos:atualizar', (_, id, dados) => db.atualizarVeiculo(id, dados));
ipcMain.handle('veiculos:excluir', (_, id) => db.excluirVeiculo(id));
ipcMain.handle('veiculos:previsaoManutencao', (_, id) => db.getPrevisaoManutencao(id));

// ============ MANUTENÇÕES ============
ipcMain.handle('manutencoes:listar', (_, veiculoId) => db.listarManutencoes(veiculoId));
ipcMain.handle('manutencoes:criar', (_, dados) => db.criarManutencao(dados));
ipcMain.handle('manutencoes:excluir', (_, id) => db.excluirManutencao(id));

// ============ ORÇAMENTOS ============
ipcMain.handle('orcamentos:listar', (_, filtros) => db.listarOrcamentos(filtros));
ipcMain.handle('orcamentos:buscar', (_, id) => db.buscarOrcamento(id));
ipcMain.handle('orcamentos:criar', (_, dados) => db.criarOrcamento(dados));
ipcMain.handle('orcamentos:atualizar', (_, id, dados) => db.atualizarOrcamento(id, dados));
ipcMain.handle('orcamentos:excluir', (_, id) => db.excluirOrcamento(id));
ipcMain.handle('orcamentos:atualizarStatus', (_, id, status) => db.atualizarStatusOrcamento(id, status));

// ============ ORÇAMENTO ITENS ============
ipcMain.handle('orcamentoItens:listar', (_, orcamentoId) => db.listarItensOrcamento(orcamentoId));
ipcMain.handle('orcamentoItens:criar', (_, dados) => db.criarItemOrcamento(dados));
ipcMain.handle('orcamentoItens:atualizar', (_, id, dados) => db.atualizarItemOrcamento(id, dados));
ipcMain.handle('orcamentoItens:excluir', (_, id) => db.excluirItemOrcamento(id));

// ============ SERVIÇOS ============
ipcMain.handle('servicos:listar', (_, filtros) => db.listarServicos(filtros));
ipcMain.handle('servicos:buscar', (_, id) => db.buscarServico(id));
ipcMain.handle('servicos:criar', (_, dados) => db.criarServico(dados));
ipcMain.handle('servicos:atualizar', (_, id, dados) => db.atualizarServico(id, dados));
ipcMain.handle('servicos:excluir', (_, id) => db.excluirServico(id));
ipcMain.handle('servicos:atualizarStatus', (_, id, status) => db.atualizarStatusServico(id, status));

// ============ PEÇAS ============
ipcMain.handle('pecas:listar', (_, filtros) => db.listarPecas(filtros));
ipcMain.handle('pecas:buscar', (_, id) => db.buscarPeca(id));
ipcMain.handle('pecas:criar', (_, dados) => db.criarPeca(dados));
ipcMain.handle('pecas:atualizar', (_, id, dados) => db.atualizarPeca(id, dados));
ipcMain.handle('pecas:excluir', (_, id) => db.excluirPeca(id));

// ============ DASHBOARD ============
ipcMain.handle('dashboard:metricas', () => db.getMetricas());
ipcMain.handle('dashboard:atividadesRecentes', () => db.getAtividadesRecentes());
ipcMain.handle('dashboard:metricasMensais', () => db.getMetricasMensais());

// ============ CUSTOS ============
ipcMain.handle('custos:listar', (_, filtros) => db.listarCustos(filtros));
ipcMain.handle('custos:buscar', (_, id) => db.buscarCusto(id));
ipcMain.handle('custos:criar', (_, dados) => db.criarCusto(dados));
ipcMain.handle('custos:atualizar', (_, id, dados) => db.atualizarCusto(id, dados));
ipcMain.handle('custos:excluir', (_, id) => db.excluirCusto(id));
ipcMain.handle('custos:relatorio', () => db.getRelatorioCustos());
ipcMain.handle('custos:marcarStatus', (_, id, status) => db.marcarCustoStatus(id, status));
ipcMain.handle('custos:historicoMensal', () => db.getHistoricoMensalPagos());
ipcMain.handle('custos:excluirPorMeta', (_, metaId) => db.excluirCustosPorMeta(metaId));
ipcMain.handle('custos:excluirPorGrupo', (_, grupoId) => db.excluirCustosPorGrupo(grupoId));
ipcMain.handle('custos:getGrupoInfo', (_, grupoId) => db.getGrupoInfo(grupoId));
ipcMain.handle('custos:marcarStatusGrupo', (_, grupoId, status, qtd) => db.marcarStatusGrupo(grupoId, status, qtd));
ipcMain.handle('custos:restaurar', (_, id) => db.restaurarCusto(id));
ipcMain.handle('custos:restaurarGrupo', (_, grupoId) => db.restaurarCustosPorGrupo(grupoId));

// ============ CUSTOS FIXOS ============
ipcMain.handle('custosFixos:listar', () => db.listarCustosFixos());
ipcMain.handle('custosFixos:criar', (_, dados) => db.criarCustoFixo(dados));
ipcMain.handle('custosFixos:atualizar', (_, id, dados) => db.atualizarCustoFixo(id, dados));
ipcMain.handle('custosFixos:excluir', (_, id) => db.excluirCustoFixo(id));

// ============ EVENTOS ============
ipcMain.handle('eventos:listar', (_, filtros) => db.listarEventos(filtros));
ipcMain.handle('eventos:criar', (_, dados) => db.criarEvento(dados));
ipcMain.handle('eventos:atualizar', (_, id, dados) => db.atualizarEvento(id, dados));
ipcMain.handle('eventos:excluir', (_, id) => db.excluirEvento(id));
ipcMain.handle('eventos:proximos', (_, minutos) => db.getEventosProximos(minutos));
ipcMain.handle('eventos:marcarNotificado', (_, id) => db.marcarEventoNotificado(id));

// ============ METAS ============
ipcMain.handle('metas:listar', () => db.listarMetas());
ipcMain.handle('metas:criar', (_, dados) => db.criarMeta(dados));
ipcMain.handle('metas:atualizar', (_, id, dados) => db.atualizarMeta(id, dados));
ipcMain.handle('metas:excluir', (_, id) => db.excluirMeta(id));
ipcMain.handle('metas:saldo', () => db.getSaldoLivre());
