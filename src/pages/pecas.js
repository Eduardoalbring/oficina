// ============ PEÇAS PAGE ============
const Pecas = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const pecas = await electronAPI.pecas.listar({});

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Peças</h1>
              <p class="page-subtitle">${pecas.length} peça(s) cadastrada(s)</p>
            </div>
            <button class="btn btn-primary" onclick="Pecas.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Nova Peça
            </button>
          </div>
          <div id="pecas-table"></div>
        </div>
      `;

      this.renderTable(pecas);
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar peças</h3></div>';
    }
  },

  renderTable(pecas) {
    const container = document.getElementById('pecas-table');
    container.innerHTML = Table.render({
      columns: [
        { label: 'Nome', render: row => `<strong>${row.nome || '-'}</strong>` },
        { label: 'Categoria', render: row => `<span class="tag">${row.categoria || 'geral'}</span>` },
        { label: 'Unidade', key: 'unidade' },
        { label: 'Preço Custo', render: row => Helpers.formatMoney(row.preco_custo) },
        { label: 'Preço Venda', render: row => Helpers.formatMoney(row.preco_venda) },
        { label: 'Margem', render: row => {
          const margem = row.preco_custo > 0 ? ((row.preco_venda - row.preco_custo) / row.preco_custo * 100) : 0;
          const color = margem >= 30 ? 'positive' : margem >= 0 ? '' : 'negative';
          return `<span class="summary-value ${color}">${margem.toFixed(1)}%</span>`;
        }},
        { label: 'Ações', width: '120px', render: row => `
          <div class="btn-group">
            <button class="btn-icon" onclick="event.stopPropagation(); Pecas.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Pecas.excluir(${row.id}, '${(row.nome || '').replace(/'/g, "\\'")}')" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: pecas,
      searchPlaceholder: 'Buscar peças...',
      emptyMessage: 'Nenhuma peça cadastrada',
    });

    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.pecas.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let peca = { nome: '', categoria: 'geral', unidade: 'un', preco_custo: 0, preco_venda: 0, descricao: '' };
    if (id) peca = await electronAPI.pecas.buscar(id);

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Nova'} Peça</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Nome</label>
          <input type="text" id="peca-nome" value="${peca.nome || ''}" placeholder="Nome da peça">
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Categoria</label>
            <select id="peca-categoria">
              <option value="geral" ${peca.categoria === 'geral' ? 'selected' : ''}>Geral</option>
              <option value="motor" ${peca.categoria === 'motor' ? 'selected' : ''}>Motor</option>
              <option value="suspensao" ${peca.categoria === 'suspensao' ? 'selected' : ''}>Suspensão</option>
              <option value="freios" ${peca.categoria === 'freios' ? 'selected' : ''}>Freios</option>
              <option value="eletrica" ${peca.categoria === 'eletrica' ? 'selected' : ''}>Elétrica</option>
              <option value="funilaria" ${peca.categoria === 'funilaria' ? 'selected' : ''}>Funilaria</option>
              <option value="acessorios" ${peca.categoria === 'acessorios' ? 'selected' : ''}>Acessórios</option>
              <option value="filtros" ${peca.categoria === 'filtros' ? 'selected' : ''}>Filtros</option>
              <option value="lubrificantes" ${peca.categoria === 'lubrificantes' ? 'selected' : ''}>Lubrificantes</option>
            </select>
          </div>
          <div class="form-group">
            <label>Unidade</label>
            <select id="peca-unidade">
              <option value="un" ${peca.unidade === 'un' ? 'selected' : ''}>Unidade</option>
              <option value="par" ${peca.unidade === 'par' ? 'selected' : ''}>Par</option>
              <option value="jogo" ${peca.unidade === 'jogo' ? 'selected' : ''}>Jogo</option>
              <option value="litro" ${peca.unidade === 'litro' ? 'selected' : ''}>Litro</option>
              <option value="metro" ${peca.unidade === 'metro' ? 'selected' : ''}>Metro</option>
              <option value="kg" ${peca.unidade === 'kg' ? 'selected' : ''}>Kg</option>
            </select>
          </div>
          <div class="form-group">
            <label>Preço Custo</label>
            <input type="number" step="0.01" id="peca-preco_custo" value="${peca.preco_custo || 0}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Preço Venda</label>
            <input type="number" step="0.01" id="peca-preco_venda" value="${peca.preco_venda || 0}">
          </div>
          <div class="form-group">
            <label>Descrição</label>
            <input type="text" id="peca-descricao" value="${peca.descricao || ''}" placeholder="Descrição ou referência">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Pecas.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const dados = {
      nome: document.getElementById('peca-nome').value,
      categoria: document.getElementById('peca-categoria').value,
      unidade: document.getElementById('peca-unidade').value,
      preco_custo: parseFloat(document.getElementById('peca-preco_custo').value) || 0,
      preco_venda: parseFloat(document.getElementById('peca-preco_venda').value) || 0,
      descricao: document.getElementById('peca-descricao').value,
    };

    try {
      if (id) {
        await electronAPI.pecas.atualizar(id, dados);
        Toast.success('Peça atualizada!');
      } else {
        await electronAPI.pecas.criar(dados);
        Toast.success('Peça cadastrada!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar peça');
    }
  },

  excluir(id, nome) {
    Modal.confirm('Excluir Peça', `Deseja excluir a peça "${nome}"?`, async () => {
      try {
        await electronAPI.pecas.excluir(id);
        Toast.success('Peça excluída!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir peça');
      }
    });
  }
};
