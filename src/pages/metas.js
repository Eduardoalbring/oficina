// ============ METAS PAGE ============
const Metas = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const [metas, saldo] = await Promise.all([
        electronAPI.metas.listar(),
        electronAPI.metas.saldo(),
      ]);

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Metas</h1>
              <p class="page-subtitle">Acompanhe suas metas financeiras</p>
            </div>
            <button class="btn btn-primary" onclick="Metas.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Nova Meta
            </button>
          </div>

          <div class="cards-grid" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:24px">
            <div class="metric-card">
              <div class="metric-icon green">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(saldo.faturamento)}</h3>
                <p>Faturamento Total</p>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon red">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(saldo.custos)}</h3>
                <p>Custos Totais</p>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon ${saldo.saldo >= 0 ? 'blue' : 'red'}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(saldo.saldo)}</h3>
                <p>Saldo Livre</p>
              </div>
            </div>
          </div>

          <div id="metas-list" class="cards-grid"></div>
        </div>
      `;

      this.renderMetas(metas);
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar metas</h3></div>';
    }
  },

  renderMetas(metas) {
    const container = document.getElementById('metas-list');

    if (!metas || metas.length === 0) {
      container.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>Nenhuma meta cadastrada</h3><p>Crie uma meta para acompanhar seu progresso</p></div>';
      return;
    }

    container.innerHTML = metas.map(meta => {
      const icons = { target: '🎯', car: '🚗', money: '💰', tool: '🔧', star: '⭐', trophy: '🏆' };
      const icon = icons[meta.icone] || '🎯';
      const progress = meta.valor_alvo > 0 ? Math.min(100, Math.round((0 / meta.valor_alvo) * 100)) : 0;
      const statusClass = meta.status === 'concluida' ? 'green' : 'blue';

      return `
        <div class="card">
          <div class="card-header">
            <span style="font-size:24px">${icon}</span>
            <div class="btn-group">
              <button class="btn-icon" onclick="Metas.openForm(${meta.id})" title="Editar">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              </button>
              <button class="btn-icon danger" onclick="Metas.excluir(${meta.id})" title="Excluir">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
          <h3 style="font-size:15px;margin-bottom:8px">${meta.titulo}</h3>
          <p style="color:var(--text-muted);font-size:13px;margin-bottom:12px">Valor Alvo: ${Helpers.formatMoney(meta.valor_alvo)}</p>
          <div class="progress-bar">
            <div class="progress-fill ${statusClass}" style="width:${progress}%"></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:8px">
            <span style="font-size:11px;color:var(--text-muted)">${progress}%</span>
            ${Helpers.getStatusBadge(meta.status)}
          </div>
        </div>
      `;
    }).join('');
  },

  async openForm(id = null) {
    let meta = { titulo: '', valor_alvo: 0, status: 'pendente', icone: 'target' };
    if (id) meta = await electronAPI.metas.listar().then(list => list.find(m => m.id === id)) || meta;

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Nova'} Meta</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Título</label>
          <input type="text" id="meta-titulo" value="${meta.titulo || ''}" placeholder="Nome da meta">
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Valor Alvo (R$)</label>
            <input type="number" step="0.01" id="meta-valor_alvo" value="${meta.valor_alvo || 0}">
          </div>
          <div class="form-group">
            <label>Status</label>
            <select id="meta-status">
              <option value="pendente" ${meta.status === 'pendente' ? 'selected' : ''}>Pendente</option>
              <option value="em_andamento" ${meta.status === 'em_andamento' ? 'selected' : ''}>Em Andamento</option>
              <option value="concluida" ${meta.status === 'concluida' ? 'selected' : ''}>Concluída</option>
            </select>
          </div>
          <div class="form-group">
            <label>Ícone</label>
            <select id="meta-icone">
              <option value="target" ${meta.icone === 'target' ? 'selected' : ''}>🎯 Alvo</option>
              <option value="car" ${meta.icone === 'car' ? 'selected' : ''}>🚗 Carro</option>
              <option value="money" ${meta.icone === 'money' ? 'selected' : ''}>💰 Dinheiro</option>
              <option value="tool" ${meta.icone === 'tool' ? 'selected' : ''}>🔧 Ferramenta</option>
              <option value="star" ${meta.icone === 'star' ? 'selected' : ''}>⭐ Estrela</option>
              <option value="trophy" ${meta.icone === 'trophy' ? 'selected' : ''}>🏆 Troféu</option>
            </select>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Metas.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const dados = {
      titulo: document.getElementById('meta-titulo').value,
      valor_alvo: parseFloat(document.getElementById('meta-valor_alvo').value) || 0,
      status: document.getElementById('meta-status').value,
      icone: document.getElementById('meta-icone').value,
    };

    try {
      if (id) {
        await electronAPI.metas.atualizar(id, dados);
        Toast.success('Meta atualizada!');
      } else {
        await electronAPI.metas.criar(dados);
        Toast.success('Meta criada!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar meta');
    }
  },

  excluir(id) {
    Modal.confirm('Excluir Meta', 'Deseja excluir esta meta?', async () => {
      try {
        await electronAPI.metas.excluir(id);
        Toast.success('Meta excluída!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir');
      }
    });
  }
};
