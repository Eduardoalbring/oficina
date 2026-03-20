// ============ ORÇAMENTOS PAGE ============
const Orcamentos = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const orcamentos = await electronAPI.orcamentos.listar({});

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Orçamentos</h1>
              <p class="page-subtitle">${orcamentos.length} orçamento(s)</p>
            </div>
            <button class="btn btn-primary" onclick="Orcamentos.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Novo Orçamento
            </button>
          </div>
          <div id="orcamentos-table"></div>
        </div>
      `;

      this.renderTable(orcamentos);
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar orçamentos</h3></div>';
    }
  },

  renderTable(orcamentos) {
    const container = document.getElementById('orcamentos-table');
    container.innerHTML = Table.render({
      columns: [
        { label: '#', render: row => `<strong>#${row.id}</strong>` },
        { label: 'Título', render: row => `<strong>${row.titulo || 'Sem Título'}</strong>` },
        { label: 'Cliente', key: 'cliente_nome' },
        { label: 'Veículo', render: row => row.veiculo_placa ? `<span class="plate-badge">${row.veiculo_placa}</span>` : '-' },
        { label: 'Total', render: row => {
          const total = (row.total_itens || 0) + (row.mao_de_obra || 0) - (row.desconto || 0);
          return `<strong>${Helpers.formatMoney(total)}</strong>`;
        }},
        { label: 'Status', render: row => Helpers.getStatusBadge(row.status) },
        { label: 'Ações', width: '160px', render: row => `
          <div class="btn-group">
            <button class="btn-icon" onclick="event.stopPropagation(); Orcamentos.detalhar(${row.id})" title="Ver detalhes">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="btn-icon" onclick="event.stopPropagation(); Orcamentos.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Orcamentos.excluir(${row.id})" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: orcamentos,
      searchPlaceholder: 'Buscar orçamentos...',
      emptyMessage: 'Nenhum orçamento cadastrado',
    });

    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.orcamentos.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let orc = { cliente_id: '', veiculo_id: '', titulo: '', descricao: '', mao_de_obra: 0, desconto: 0 };
    if (id) orc = await electronAPI.orcamentos.buscar(id);

    const clientes = await electronAPI.clientes.listar({});
    const veiculos = await electronAPI.veiculos.listar({});

    const clienteOpts = clientes.map(c => `<option value="${c.id}" ${c.id == orc.cliente_id ? 'selected' : ''}>${c.nome}</option>`).join('');
    const veiculoOpts = veiculos.map(v => `<option value="${v.id}" ${v.id == orc.veiculo_id ? 'selected' : ''}>${v.placa} - ${v.marca} ${v.modelo} (${v.cliente_nome})</option>`).join('');

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Novo'} Orçamento</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Título</label>
          <input type="text" id="orc-titulo" value="${orc.titulo || ''}" placeholder="Título do orçamento">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Cliente *</label>
            <select id="orc-cliente_id"><option value="">Selecione</option>${clienteOpts}</select>
          </div>
          <div class="form-group">
            <label>Veículo</label>
            <select id="orc-veiculo_id" onchange="Orcamentos.verificarManutencoes(this.value)"><option value="">Nenhum</option>${veiculoOpts}</select>
            <div id="orc-alertas-manutencao"></div>
          </div>
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <textarea id="orc-descricao" placeholder="Descrição do orçamento">${orc.descricao || ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Mão de Obra (R$)</label>
            <input type="number" step="0.01" id="orc-mao_de_obra" value="${orc.mao_de_obra || 0}">
          </div>
          <div class="form-group">
            <label>Desconto (R$)</label>
            <input type="number" step="0.01" id="orc-desconto" value="${orc.desconto || 0}">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Orcamentos.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const clienteId = document.getElementById('orc-cliente_id').value;
    if (!clienteId) { Toast.warning('Selecione um cliente!'); return; }

    const dados = {
      cliente_id: parseInt(clienteId),
      veiculo_id: document.getElementById('orc-veiculo_id').value || null,
      titulo: document.getElementById('orc-titulo').value,
      descricao: document.getElementById('orc-descricao').value,
      mao_de_obra: parseFloat(document.getElementById('orc-mao_de_obra').value) || 0,
      desconto: parseFloat(document.getElementById('orc-desconto').value) || 0,
    };

    try {
      if (id) {
        await electronAPI.orcamentos.atualizar(id, dados);
        Toast.success('Orçamento atualizado!');
      } else {
        await electronAPI.orcamentos.criar(dados);
        Toast.success('Orçamento criado!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar orçamento');
    }
  },

  async detalhar(id) {
    const orc = await electronAPI.orcamentos.buscar(id);
    if (!orc) return;

    const pecas = await electronAPI.pecas.listar({});
    const pecaOpts = pecas.map(p => `<option value="${p.id}">${p.nome} (${Helpers.formatMoney(p.preco_venda)})</option>`).join('');

    const totalItens = (orc.itens || []).reduce((s, i) => s + (i.comprado_pelo_cliente ? 0 : (i.quantidade || 1) * (i.valor_unitario || 0)), 0);
    const total = totalItens + (orc.mao_de_obra || 0) - (orc.desconto || 0);

    let itensHtml = '';
    if (orc.itens && orc.itens.length > 0) {
      itensHtml = `<table style="margin-top:12px">
        <thead><tr><th>Descrição</th><th>Qtd</th><th>Valor Unit.</th><th>Subtotal</th><th style="width:60px">Ações</th></tr></thead>
        <tbody>
          ${orc.itens.map(item => `
            <tr>
              <td>${item.descricao || '-'} ${item.comprado_pelo_cliente ? '<span class="tag">Cliente</span>' : ''}</td>
              <td>${item.quantidade}</td>
              <td>${Helpers.formatMoney(item.valor_unitario)}</td>
              <td>${Helpers.formatMoney((item.quantidade || 1) * (item.valor_unitario || 0))}</td>
              <td>
                <button class="btn-icon danger" onclick="Orcamentos.excluirItem(${item.id}, ${id})" title="Remover">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
    }

    Modal.open(`
      <div class="modal-header">
        <h2>Orçamento #${orc.id}</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="detail-grid">
          <div class="detail-item"><label>Título</label><span>${orc.titulo || 'Sem Título'}</span></div>
          <div class="detail-item"><label>Status</label><span>${Helpers.getStatusBadge(orc.status)}</span></div>
          <div class="detail-item"><label>Cliente</label><span>${orc.cliente_nome || '-'}</span></div>
          <div class="detail-item"><label>Veículo</label><span>${orc.veiculo_placa ? `${orc.veiculo_marca} ${orc.veiculo_modelo} - ${orc.veiculo_placa}` : '-'}</span></div>
        </div>

        <h3 style="margin-bottom:8px">Itens</h3>
        ${itensHtml || '<p style="color:var(--text-muted)">Nenhum item adicionado</p>'}

        <div style="margin-top:16px; padding:12px; background:var(--bg-input); border-radius:var(--radius-sm)">
          <div class="summary-row"><span class="summary-label">Subtotal Peças</span><span class="summary-value">${Helpers.formatMoney(totalItens)}</span></div>
          <div class="summary-row"><span class="summary-label">Mão de Obra</span><span class="summary-value">${Helpers.formatMoney(orc.mao_de_obra)}</span></div>
          <div class="summary-row"><span class="summary-label">Desconto</span><span class="summary-value negative">-${Helpers.formatMoney(orc.desconto)}</span></div>
          <div class="summary-row total"><span class="summary-label">TOTAL</span><span class="summary-value">${Helpers.formatMoney(total)}</span></div>
        </div>

        <hr class="section-divider">
        <h3 style="margin-bottom:12px">Adicionar Item</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Peça (opcional)</label>
            <select id="item-peca_id" onchange="Orcamentos.onPecaSelect()"><option value="">Manual</option>${pecaOpts}</select>
          </div>
          <div class="form-group">
            <label>Descrição</label>
            <input type="text" id="item-descricao" placeholder="Descrição do item">
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Quantidade</label>
            <input type="number" id="item-quantidade" value="1" min="1">
          </div>
          <div class="form-group">
            <label>Valor Unitário</label>
            <input type="number" step="0.01" id="item-valor_unitario" value="0">
          </div>
          <div class="form-group">
            <label>Custo Unitário</label>
            <input type="number" step="0.01" id="item-preco_custo" value="0">
          </div>
        </div>
        <button class="btn btn-success" onclick="Orcamentos.addItem(${id})" style="margin-top:8px">Adicionar Item</button>

        <hr class="section-divider">
        <div class="btn-group" style="justify-content:space-between">
          <div class="btn-group">
            ${orc.status !== 'aprovado' ? `<button class="btn btn-success btn-sm" onclick="Orcamentos.mudarStatus(${id}, 'aprovado')">✅ Aprovar</button>` : ''}
            ${orc.status !== 'rejeitado' ? `<button class="btn btn-danger btn-sm" onclick="Orcamentos.mudarStatus(${id}, 'rejeitado')">❌ Rejeitar</button>` : ''}
          </div>
          <button class="btn btn-outline btn-sm" onclick="Orcamentos.exportPDF(${id})">📄 Exportar PDF</button>
        </div>
      </div>
    `, { wide: true });
  },

  async onPecaSelect() {
    const pecaId = document.getElementById('item-peca_id').value;
    if (pecaId) {
      const peca = await electronAPI.pecas.buscar(parseInt(pecaId));
      if (peca) {
        document.getElementById('item-descricao').value = peca.nome;
        document.getElementById('item-valor_unitario').value = peca.preco_venda || 0;
        document.getElementById('item-preco_custo').value = peca.preco_custo || 0;
      }
    }
  },

  async addItem(orcamentoId) {
    const dados = {
      orcamento_id: orcamentoId,
      peca_id: document.getElementById('item-peca_id').value || null,
      descricao: document.getElementById('item-descricao').value || 'Novo Item',
      quantidade: parseFloat(document.getElementById('item-quantidade').value) || 1,
      valor_unitario: parseFloat(document.getElementById('item-valor_unitario').value) || 0,
      preco_custo_unitario: parseFloat(document.getElementById('item-preco_custo').value) || 0,
      categoria: 'peca',
    };

    try {
      await electronAPI.orcamentoItens.criar(dados);
      Toast.success('Item adicionado!');
      this.detalhar(orcamentoId);
    } catch (err) {
      Toast.error('Erro ao adicionar item');
    }
  },

  async excluirItem(itemId, orcamentoId) {
    try {
      await electronAPI.orcamentoItens.excluir(itemId);
      Toast.success('Item removido!');
      this.detalhar(orcamentoId);
    } catch (err) {
      Toast.error('Erro ao remover item');
    }
  },

  async mudarStatus(id, status) {
    try {
      await electronAPI.orcamentos.atualizarStatus(id, status);
      Toast.success(`Status atualizado para ${status}!`);
      this.detalhar(id);
    } catch (err) {
      Toast.error('Erro ao atualizar status');
    }
  },

  async exportPDF(id) {
    const orc = await electronAPI.orcamentos.buscar(id);
    PDFExport.exportOrcamento(orc);
    Toast.success('PDF gerado!');
  },

  excluir(id) {
    Modal.confirm('Excluir Orçamento', 'Deseja excluir este orçamento e todos os seus itens?', async () => {
      try {
        await electronAPI.orcamentos.excluir(id);
        Toast.success('Orçamento excluído!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir');
      }
    });
  },

  async verificarManutencoes(veiculoId) {
    const alertasDiv = document.getElementById('orc-alertas-manutencao');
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
        html += '<div style="font-size:0.85em; color:var(--text-muted); margin-top:8px">Considere adicionar esses itens ao orçamento.</div></div>';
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
