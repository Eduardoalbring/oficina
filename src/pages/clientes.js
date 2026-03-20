// ============ CLIENTES PAGE ============
const Clientes = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const clientes = await electronAPI.clientes.listar({});

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Clientes</h1>
              <p class="page-subtitle">${clientes.length} cliente(s) cadastrado(s)</p>
            </div>
            <button class="btn btn-primary" onclick="Clientes.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Novo Cliente
            </button>
          </div>
          <div id="clientes-table"></div>
        </div>
      `;

      this.renderTable(clientes);
    } catch (err) {
      console.error('Clientes error:', err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar clientes</h3></div>';
    }
  },

  renderTable(clientes) {
    const container = document.getElementById('clientes-table');
    container.innerHTML = Table.render({
      columns: [
        { label: 'Nome', key: 'nome', render: row => `<strong>${row.nome || 'Sem Nome'}</strong>` },
        { label: 'Telefone', key: 'telefone' },
        { label: 'Email', key: 'email' },
        { label: 'CPF/CNPJ', key: 'cpf_cnpj' },
        { label: 'Tipo', render: row => row.tipo === 'pj' ? '<span class="badge badge-purple">PJ</span>' : '<span class="badge badge-blue">PF</span>' },
        { label: 'Ações', width: '120px', render: row => `
          <div class="btn-group">
            <button class="btn-icon" onclick="event.stopPropagation(); Clientes.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Clientes.excluir(${row.id}, '${(row.nome || '').replace(/'/g, "\\'")}')" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: clientes,
      searchPlaceholder: 'Buscar clientes...',
      emptyMessage: 'Nenhum cliente cadastrado',
    });

    // Search
    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.clientes.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let cliente = { nome: '', telefone: '', email: '', endereco: '', cpf_cnpj: '', tipo: 'pf', notas: '' };
    if (id) {
      cliente = await electronAPI.clientes.buscar(id);
    }

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Novo'} Cliente</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group">
            <label>Nome</label>
            <input type="text" id="cli-nome" value="${cliente.nome || ''}" placeholder="Nome do cliente">
          </div>
          <div class="form-group">
            <label>Tipo</label>
            <select id="cli-tipo">
              <option value="pf" ${cliente.tipo === 'pf' ? 'selected' : ''}>Pessoa Física</option>
              <option value="pj" ${cliente.tipo === 'pj' ? 'selected' : ''}>Pessoa Jurídica</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Telefone</label>
            <input type="text" id="cli-telefone" value="${cliente.telefone || ''}" placeholder="(00) 00000-0000">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="cli-email" value="${cliente.email || ''}" placeholder="email@exemplo.com">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>CPF/CNPJ</label>
            <input type="text" id="cli-cpf_cnpj" value="${cliente.cpf_cnpj || ''}" placeholder="000.000.000-00">
          </div>
          <div class="form-group">
            <label>Endereço</label>
            <input type="text" id="cli-endereco" value="${cliente.endereco || ''}" placeholder="Endereço completo">
          </div>
        </div>
        <div class="form-group">
          <label>Notas</label>
          <textarea id="cli-notas" placeholder="Observações sobre o cliente">${cliente.notas || ''}</textarea>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Clientes.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const dados = {
      nome: document.getElementById('cli-nome').value,
      telefone: document.getElementById('cli-telefone').value,
      email: document.getElementById('cli-email').value,
      endereco: document.getElementById('cli-endereco').value,
      cpf_cnpj: document.getElementById('cli-cpf_cnpj').value,
      tipo: document.getElementById('cli-tipo').value,
      notas: document.getElementById('cli-notas').value,
    };

    try {
      if (id) {
        await electronAPI.clientes.atualizar(id, dados);
        Toast.success('Cliente atualizado!');
      } else {
        await electronAPI.clientes.criar(dados);
        Toast.success('Cliente criado!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar cliente');
      console.error(err);
    }
  },

  excluir(id, nome) {
    Modal.confirm('Excluir Cliente', `Deseja realmente excluir o cliente "${nome}"? Todos os dados relacionados serão excluídos.`, async () => {
      try {
        await electronAPI.clientes.excluir(id);
        Toast.success('Cliente excluído!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir cliente');
      }
    });
  }
};
