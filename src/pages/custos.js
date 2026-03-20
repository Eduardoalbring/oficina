// ============ CUSTOS PAGE ============
const Custos = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const custos = await electronAPI.custos.listar({});

      const totalPago = custos.filter(c => c.status === 'pago').reduce((s, c) => s + c.valor, 0);
      const totalPrevisto = custos.filter(c => c.status === 'previsto').reduce((s, c) => s + c.valor, 0);

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Custos</h1>
              <p class="page-subtitle">${custos.length} registro(s)</p>
            </div>
            <div class="btn-group">
              <button class="btn btn-outline" onclick="Custos.gerenciarFixos()">📋 Custos Fixos</button>
              <button class="btn btn-primary" onclick="Custos.openForm()">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Novo Custo
              </button>
            </div>
          </div>

          <div class="cards-grid" style="grid-template-columns:1fr 1fr 1fr">
            <div class="metric-card">
              <div class="metric-icon red">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(totalPago)}</h3>
                <p>Total Pago</p>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon orange">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(totalPrevisto)}</h3>
                <p>Total Previsto</p>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon blue">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(totalPago + totalPrevisto)}</h3>
                <p>Total Geral</p>
              </div>
            </div>
          </div>

          <div id="custos-table"></div>
        </div>
      `;

      this.renderTable(custos);
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar custos</h3></div>';
    }
  },

  renderTable(custos) {
    const container = document.getElementById('custos-table');
    container.innerHTML = Table.render({
      columns: [
        { label: 'Descrição', render: row => `<strong>${Helpers.truncate(row.descricao, 40)}</strong>` },
        { label: 'Tipo', render: row => `<span class="tag">${row.tipo || '-'}</span>` },
        { label: 'Categoria', render: row => `<span class="tag">${row.categoria || '-'}</span>` },
        { label: 'Valor', render: row => `<strong>${Helpers.formatMoney(row.valor)}</strong>` },
        { label: 'Data', render: row => Helpers.formatDate(row.data) },
        { label: 'Status', render: row => Helpers.getStatusBadge(row.status) },
        { label: 'Ações', width: '140px', render: row => `
          <div class="btn-group">
            ${row.status === 'previsto' ? `<button class="btn-icon" onclick="event.stopPropagation(); Custos.marcarPago(${row.id})" title="Marcar como Pago" style="color:var(--accent-green)">✅</button>` : ''}
            <button class="btn-icon" onclick="event.stopPropagation(); Custos.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Custos.excluir(${row.id})" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: custos,
      searchPlaceholder: 'Buscar custos...',
      emptyMessage: 'Nenhum custo registrado',
    });

    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.custos.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let custo = { tipo: 'pecas', categoria: 'outros', descricao: '', valor: 0, data: new Date().toISOString().slice(0, 10), observacoes: '', status: 'pago', parcelas: 1 };
    if (id) custo = await electronAPI.custos.buscar(id);

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Novo'} Custo</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Descrição</label>
          <input type="text" id="custo-descricao" value="${custo.descricao || ''}" placeholder="Descrição do custo">
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Tipo</label>
            <select id="custo-tipo">
              <option value="pecas" ${custo.tipo === 'pecas' ? 'selected' : ''}>Peças</option>
              <option value="despesas" ${custo.tipo === 'despesas' ? 'selected' : ''}>Despesas</option>
              <option value="investimento" ${custo.tipo === 'investimento' ? 'selected' : ''}>Investimento</option>
            </select>
          </div>
          <div class="form-group">
            <label>Categoria</label>
            <select id="custo-categoria">
              <option value="outros" ${custo.categoria === 'outros' ? 'selected' : ''}>Outros</option>
              <option value="pecas" ${custo.categoria === 'pecas' ? 'selected' : ''}>Peças</option>
              <option value="ferramentas" ${custo.categoria === 'ferramentas' ? 'selected' : ''}>Ferramentas</option>
              <option value="aluguel" ${custo.categoria === 'aluguel' ? 'selected' : ''}>Aluguel</option>
              <option value="energia" ${custo.categoria === 'energia' ? 'selected' : ''}>Energia</option>
              <option value="agua" ${custo.categoria === 'agua' ? 'selected' : ''}>Água</option>
              <option value="salarios" ${custo.categoria === 'salarios' ? 'selected' : ''}>Salários</option>
              <option value="marketing" ${custo.categoria === 'marketing' ? 'selected' : ''}>Marketing</option>
              <option value="manutencao" ${custo.categoria === 'manutencao' ? 'selected' : ''}>Manutenção</option>
            </select>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select id="custo-status">
              <option value="pago" ${custo.status === 'pago' ? 'selected' : ''}>Pago</option>
              <option value="previsto" ${custo.status === 'previsto' ? 'selected' : ''}>Previsto</option>
            </select>
          </div>
        </div>
        <div class="form-row${id ? '' : '-3'}">
          <div class="form-group">
            <label>Valor (R$)</label>
            <input type="number" step="0.01" id="custo-valor" value="${custo.valor || 0}">
          </div>
          <div class="form-group">
            <label>Data</label>
            <input type="date" id="custo-data" value="${custo.data || ''}">
          </div>
          ${!id ? `<div class="form-group"><label>Parcelas</label><input type="number" id="custo-parcelas" value="1" min="1" max="48"></div>` : ''}
        </div>
        <div class="form-group">
          <label>Observações</label>
          <textarea id="custo-obs" placeholder="Observações">${custo.observacoes || ''}</textarea>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Custos.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const dados = {
      tipo: document.getElementById('custo-tipo').value,
      categoria: document.getElementById('custo-categoria').value,
      descricao: document.getElementById('custo-descricao').value,
      valor: parseFloat(document.getElementById('custo-valor').value) || 0,
      data: document.getElementById('custo-data').value,
      observacoes: document.getElementById('custo-obs').value,
      status: document.getElementById('custo-status').value,
    };

    if (!id) {
      const parcelasEl = document.getElementById('custo-parcelas');
      dados.parcelas = parcelasEl ? parseInt(parcelasEl.value) || 1 : 1;
    }

    try {
      if (id) {
        await electronAPI.custos.atualizar(id, dados);
        Toast.success('Custo atualizado!');
      } else {
        await electronAPI.custos.criar(dados);
        Toast.success('Custo registrado!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar custo');
    }
  },

  async marcarPago(id) {
    try {
      await electronAPI.custos.marcarStatus(id, 'pago');
      Toast.success('Marcado como pago!');
      this.render();
    } catch (err) {
      Toast.error('Erro ao atualizar status');
    }
  },

  excluir(id) {
    Modal.confirm('Excluir Custo', 'Deseja excluir este custo?', async () => {
      try {
        await electronAPI.custos.excluir(id);
        Toast.success('Custo excluído!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir');
      }
    });
  },

  async gerenciarFixos() {
    const fixos = await electronAPI.custosFixos.listar();

    let tabelaHtml = '';
    if (fixos.length > 0) {
      tabelaHtml = `<table style="margin-bottom:16px">
        <thead><tr><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Categoria</th><th style="width:60px">Ações</th></tr></thead>
        <tbody>
          ${fixos.map(f => `<tr>
            <td>${f.descricao}</td>
            <td>${Helpers.formatMoney(f.valor)}</td>
            <td>Dia ${f.dia_vencimento}</td>
            <td><span class="tag">${f.categoria}</span></td>
            <td><button class="btn-icon danger" onclick="Custos.excluirFixo(${f.id})" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
    }

    Modal.open(`
      <div class="modal-header">
        <h2>Custos Fixos Mensais</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="info-box">Custos fixos são lançados automaticamente todo mês como "previsto".</div>
        ${tabelaHtml || '<p style="color:var(--text-muted);margin-bottom:16px">Nenhum custo fixo cadastrado</p>'}

        <hr class="section-divider">
        <h3 style="margin-bottom:12px">Adicionar Custo Fixo</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Descrição</label>
            <input type="text" id="fixo-descricao" placeholder="Ex: Aluguel">
          </div>
          <div class="form-group">
            <label>Valor (R$)</label>
            <input type="number" step="0.01" id="fixo-valor" value="0">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Dia do Vencimento</label>
            <input type="number" id="fixo-dia" min="1" max="31" value="10">
          </div>
          <div class="form-group">
            <label>Categoria</label>
            <select id="fixo-categoria">
              <option value="aluguel">Aluguel</option>
              <option value="energia">Energia</option>
              <option value="agua">Água</option>
              <option value="salarios">Salários</option>
              <option value="outros">Outros</option>
            </select>
          </div>
        </div>
        <button class="btn btn-success" onclick="Custos.salvarFixo()">Adicionar</button>
      </div>
    `, { wide: true });
  },

  async salvarFixo() {
    const dados = {
      descricao: document.getElementById('fixo-descricao').value,
      valor: parseFloat(document.getElementById('fixo-valor').value) || 0,
      dia_vencimento: parseInt(document.getElementById('fixo-dia').value) || 10,
      categoria: document.getElementById('fixo-categoria').value,
    };

    try {
      await electronAPI.custosFixos.criar(dados);
      Toast.success('Custo fixo adicionado!');
      this.gerenciarFixos();
    } catch (err) {
      Toast.error('Erro ao salvar custo fixo');
    }
  },

  async excluirFixo(id) {
    try {
      await electronAPI.custosFixos.excluir(id);
      Toast.success('Custo fixo excluído!');
      this.gerenciarFixos();
    } catch (err) {
      Toast.error('Erro ao excluir');
    }
  }
};
