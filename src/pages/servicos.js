// ============ SERVIÇOS (Ordens de Serviço) PAGE ============
const Servicos = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const servicos = await electronAPI.servicos.listar({});

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Ordens de Serviço</h1>
              <p class="page-subtitle">${servicos.length} OS cadastrada(s)</p>
            </div>
            <button class="btn btn-primary" onclick="Servicos.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Nova OS
            </button>
          </div>
          <div id="servicos-table"></div>
        </div>
      `;

      this.renderTable(servicos);
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar OS</h3></div>';
    }
  },

  renderTable(servicos) {
    const container = document.getElementById('servicos-table');
    container.innerHTML = Table.render({
      columns: [
        { label: '#', render: row => `<strong>#${row.id}</strong>` },
        { label: 'Título', render: row => `<strong>${row.titulo || 'Sem Título'}</strong>` },
        { label: 'Cliente', key: 'cliente_nome' },
        { label: 'Veículo', render: row => row.veiculo_placa ? `<span class="plate-badge">${row.veiculo_placa}</span>` : '-' },
        { label: 'Prioridade', render: row => Helpers.getPrioridadeBadge(row.prioridade) },
        { label: 'Status', render: row => Helpers.getStatusBadge(row.status) },
        { label: 'Criado', render: row => Helpers.formatDate(row.criado_em) },
        { label: 'Ações', width: '160px', render: row => `
          <div class="btn-group">
            <button class="btn-icon" onclick="event.stopPropagation(); Servicos.detalhar(${row.id})" title="Detalhes">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="btn-icon" onclick="event.stopPropagation(); Servicos.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Servicos.excluir(${row.id})" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: servicos,
      searchPlaceholder: 'Buscar OS por título, cliente ou placa...',
      emptyMessage: 'Nenhuma OS cadastrada',
    });

    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.servicos.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let serv = { cliente_id: '', veiculo_id: '', orcamento_id: '', titulo: '', descricao: '', prioridade: 'normal', data_inicio: '', data_fim: '', notas: '' };
    if (id) serv = await electronAPI.servicos.buscar(id);

    const clientes = await electronAPI.clientes.listar({});
    const veiculos = await electronAPI.veiculos.listar({});
    const orcamentos = await electronAPI.orcamentos.listar({});

    const clienteOpts = clientes.map(c => `<option value="${c.id}" ${c.id == serv.cliente_id ? 'selected' : ''}>${c.nome}</option>`).join('');
    const veiculoOpts = veiculos.map(v => `<option value="${v.id}" ${v.id == serv.veiculo_id ? 'selected' : ''}>${v.placa} - ${v.marca} ${v.modelo}</option>`).join('');
    const orcOpts = orcamentos.map(o => `<option value="${o.id}" ${o.id == serv.orcamento_id ? 'selected' : ''}>#${o.id} - ${o.titulo}</option>`).join('');

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Nova'} Ordem de Serviço</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Título *</label>
          <input type="text" id="serv-titulo" value="${serv.titulo || ''}" placeholder="Ex: Troca de Óleo">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Cliente *</label>
            <select id="serv-cliente_id"><option value="">Selecione</option>${clienteOpts}</select>
          </div>
          <div class="form-group">
            <label>Veículo</label>
            <select id="serv-veiculo_id" onchange="Servicos.verificarManutencoes(this.value)"><option value="">Nenhum</option>${veiculoOpts}</select>
            <div id="serv-alertas-manutencao"></div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Orçamento Vinculado</label>
            <select id="serv-orcamento_id"><option value="">Nenhum</option>${orcOpts}</select>
          </div>
          <div class="form-group">
            <label>Prioridade</label>
            <select id="serv-prioridade">
              <option value="baixa" ${serv.prioridade === 'baixa' ? 'selected' : ''}>Baixa</option>
              <option value="normal" ${serv.prioridade === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="alta" ${serv.prioridade === 'alta' ? 'selected' : ''}>Alta</option>
              <option value="urgente" ${serv.prioridade === 'urgente' ? 'selected' : ''}>Urgente</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Data Início</label>
            <input type="date" id="serv-data_inicio" value="${serv.data_inicio || ''}">
          </div>
          <div class="form-group">
            <label>Data Fim Prevista</label>
            <input type="date" id="serv-data_fim" value="${serv.data_fim || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <textarea id="serv-descricao" placeholder="Detalhes do serviço">${serv.descricao || ''}</textarea>
        </div>
        <div class="form-group">
          <label>Notas Internas</label>
          <textarea id="serv-notas" placeholder="Observações internas">${serv.notas || ''}</textarea>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Servicos.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `, { wide: true });
  },

  async salvar(id) {
    const clienteId = document.getElementById('serv-cliente_id').value;
    if (!clienteId) { Toast.warning('Selecione um cliente!'); return; }

    const dados = {
      cliente_id: parseInt(clienteId),
      veiculo_id: document.getElementById('serv-veiculo_id').value || null,
      orcamento_id: document.getElementById('serv-orcamento_id').value || null,
      titulo: document.getElementById('serv-titulo').value,
      descricao: document.getElementById('serv-descricao').value,
      prioridade: document.getElementById('serv-prioridade').value,
      data_inicio: document.getElementById('serv-data_inicio').value || null,
      data_fim: document.getElementById('serv-data_fim').value || null,
      notas: document.getElementById('serv-notas').value,
    };

    try {
      if (id) {
        await electronAPI.servicos.atualizar(id, dados);
        Toast.success('OS atualizada!');
      } else {
        await electronAPI.servicos.criar(dados);
        Toast.success('OS criada!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar OS');
    }
  },

  async detalhar(id) {
    const serv = await electronAPI.servicos.buscar(id);
    if (!serv) return;

    Modal.open(`
      <div class="modal-header">
        <h2>OS #${serv.id}</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="detail-grid">
          <div class="detail-item"><label>Título</label><span>${serv.titulo || '-'}</span></div>
          <div class="detail-item"><label>Status</label><span>${Helpers.getStatusBadge(serv.status)}</span></div>
          <div class="detail-item"><label>Cliente</label><span>${serv.cliente_nome || '-'}</span></div>
          <div class="detail-item"><label>Veículo</label><span>${serv.veiculo_placa ? `${serv.veiculo_marca} ${serv.veiculo_modelo} - ${serv.veiculo_placa}` : '-'}</span></div>
          <div class="detail-item"><label>Prioridade</label><span>${Helpers.getPrioridadeBadge(serv.prioridade)}</span></div>
          <div class="detail-item"><label>Orçamento</label><span>${serv.orcamento_titulo || '-'}</span></div>
          <div class="detail-item"><label>Data Início</label><span>${Helpers.formatDate(serv.data_inicio)}</span></div>
          <div class="detail-item"><label>Data Fim</label><span>${Helpers.formatDate(serv.data_fim)}</span></div>
        </div>
        ${serv.descricao ? `<div style="margin-bottom:16px"><strong>Descrição:</strong><p style="color:var(--text-secondary);margin-top:4px">${serv.descricao}</p></div>` : ''}
        ${serv.notas ? `<div style="margin-bottom:16px"><strong>Notas:</strong><p style="color:var(--text-secondary);margin-top:4px">${serv.notas}</p></div>` : ''}

        <hr class="section-divider">
        <div class="btn-group" style="justify-content:space-between;flex-wrap:wrap">
          <div class="btn-group">
            ${serv.status !== 'em_andamento' ? `<button class="btn btn-primary btn-sm" onclick="Servicos.mudarStatus(${id}, 'em_andamento')">▶ Iniciar</button>` : ''}
            ${serv.status !== 'concluido' ? `<button class="btn btn-success btn-sm" onclick="Servicos.mudarStatus(${id}, 'concluido')">✅ Concluir</button>` : ''}
            ${serv.status !== 'cancelado' ? `<button class="btn btn-danger btn-sm" onclick="Servicos.mudarStatus(${id}, 'cancelado')">❌ Cancelar</button>` : ''}
          </div>
          <button class="btn btn-outline btn-sm" onclick="Servicos.exportPDF(${id})">📄 Exportar PDF</button>
        </div>
      </div>
    `, { wide: true });
  },

  async mudarStatus(id, status) {
    try {
      await electronAPI.servicos.atualizarStatus(id, status);
      Toast.success('Status atualizado!');
      this.detalhar(id);
    } catch (err) {
      Toast.error('Erro ao atualizar status');
    }
  },

  async exportPDF(id) {
    const serv = await electronAPI.servicos.buscar(id);
    PDFExport.exportOS(serv);
    Toast.success('PDF gerado!');
  },

  excluir(id) {
    Modal.confirm('Excluir OS', 'Deseja excluir esta Ordem de Serviço?', async () => {
      try {
        await electronAPI.servicos.excluir(id);
        Toast.success('OS excluída!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir OS');
      }
    });
  },

  async verificarManutencoes(veiculoId) {
    const alertasDiv = document.getElementById('serv-alertas-manutencao');
    if (!alertasDiv) return;
    if (!veiculoId) {
      alertasDiv.innerHTML = '';
      return;
    }

    try {
      const previsao = await electronAPI.veiculos.previsaoManutencao(veiculoId);
      if (previsao && previsao.alertas && previsao.alertas.length > 0) {
        let html = '<div style="margin-top:12px; padding:12px; background:var(--bg-card); border-left:4px solid var(--warning-color); border-radius:4px;">';
        html += '<strong style="color:var(--text-primary); display:block; margin-bottom:8px">⚠️ Atenção: Manutenções Pendentes/Próximas</strong>';
        previsao.alertas.forEach(a => {
          const color = a.status === 'vencido' ? 'var(--danger-color)' : 'var(--warning-color)';
          html += `<div style="font-size:0.9em; margin-bottom:4px">
            <span style="color:${color}">• ${a.manutencao.descricao}</span> 
            (${a.motivo} - ${a.status.toUpperCase()})
          </div>`;
        });
        html += '<div style="font-size:0.85em; color:var(--text-muted); margin-top:8px">Sugira esses serviços ao cliente para aumentar o ticket médio.</div></div>';
        alertasDiv.innerHTML = html;
      } else {
        alertasDiv.innerHTML = '';
      }
    } catch(e) {
      console.error('Erro ao buscar previsao manutencao', e);
      alertasDiv.innerHTML = '';
    }
  }
};
