// ============ VEÍCULOS PAGE ============
const Veiculos = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const veiculos = await electronAPI.veiculos.listar({});

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Veículos</h1>
              <p class="page-subtitle">${veiculos.length} veículo(s) cadastrado(s)</p>
            </div>
            <button class="btn btn-primary" onclick="Veiculos.openForm()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Novo Veículo
            </button>
          </div>
          <div id="veiculos-table"></div>
        </div>
      `;

      this.renderTable(veiculos);
    } catch (err) {
      console.error('Veiculos error:', err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar veículos</h3></div>';
    }
  },

  renderTable(veiculos) {
    const container = document.getElementById('veiculos-table');
    container.innerHTML = Table.render({
      columns: [
        { label: 'Placa', render: row => `<span class="plate-badge">${row.placa || '-'}</span>` },
        { label: 'Marca/Modelo', render: row => `<strong>${row.marca || ''} ${row.modelo || ''}</strong>` },
        { label: 'Ano', key: 'ano' },
        { label: 'Motor', key: 'motor' },
        { label: 'Cor', key: 'cor' },
        { label: 'Combustível', render: row => {
          const map = { gasolina: 'Gasolina', etanol: 'Etanol', diesel: 'Diesel', flex: 'Flex', eletrico: 'Elétrico', hibrido: 'Híbrido' };
          return map[row.combustivel] || row.combustivel || '-';
        }},
        { label: 'KM', render: row => row.km_atual ? `${Number(row.km_atual).toLocaleString('pt-BR')} km` : '-' },
        { label: 'Cliente', render: row => row.cliente_nome || '-' },
        { label: 'Ações', width: '120px', render: row => `
          <div class="btn-group">
            <button class="btn-icon" onclick="event.stopPropagation(); Veiculos.openForm(${row.id})" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="event.stopPropagation(); Veiculos.excluir(${row.id}, '${(row.placa || '').replace(/'/g, "\\'")}')" title="Excluir">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `}
      ],
      data: veiculos,
      searchPlaceholder: 'Buscar veículos por placa, marca, modelo...',
      emptyMessage: 'Nenhum veículo cadastrado',
    });

    // Search
    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', Helpers.debounce(async (e) => {
        const result = await electronAPI.veiculos.listar({ busca: e.target.value });
        this.renderTable(result);
      }));
    }
  },

  async openForm(id = null) {
    let veiculo = { cliente_id: '', marca: '', modelo: '', ano: '', placa: '', motor: '', cor: '', chassi: '', combustivel: 'flex', km_atual: '', notas: '' };
    if (id) {
      veiculo = await electronAPI.veiculos.buscar(id);
    }

    // Get clientes list for dropdown
    const clientes = await electronAPI.clientes.listar({});

    const clienteOptions = clientes.map(c =>
      `<option value="${c.id}" ${c.id == veiculo.cliente_id ? 'selected' : ''}>${c.nome}</option>`
    ).join('');

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Novo'} Veículo</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Cliente *</label>
          <select id="veic-cliente_id">
            <option value="">Selecione um cliente</option>
            ${clienteOptions}
          </select>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Marca</label>
            <input type="text" id="veic-marca" value="${veiculo.marca || ''}" placeholder="Ex: Volkswagen">
          </div>
          <div class="form-group">
            <label>Modelo</label>
            <input type="text" id="veic-modelo" value="${veiculo.modelo || ''}" placeholder="Ex: Gol">
          </div>
          <div class="form-group">
            <label>Ano</label>
            <input type="text" id="veic-ano" value="${veiculo.ano || ''}" placeholder="Ex: 2020/2021">
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Placa</label>
            <input type="text" id="veic-placa" value="${veiculo.placa || ''}" placeholder="ABC-1D23" style="text-transform:uppercase">
          </div>
          <div class="form-group">
            <label>Motor</label>
            <input type="text" id="veic-motor" value="${veiculo.motor || ''}" placeholder="Ex: 1.0 TSI">
          </div>
          <div class="form-group">
            <label>Cor</label>
            <input type="text" id="veic-cor" value="${veiculo.cor || ''}" placeholder="Ex: Prata">
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Chassi</label>
            <input type="text" id="veic-chassi" value="${veiculo.chassi || ''}" placeholder="Nº do chassi">
          </div>
          <div class="form-group">
            <label>Combustível</label>
            <select id="veic-combustivel">
              <option value="flex" ${veiculo.combustivel === 'flex' ? 'selected' : ''}>Flex</option>
              <option value="gasolina" ${veiculo.combustivel === 'gasolina' ? 'selected' : ''}>Gasolina</option>
              <option value="etanol" ${veiculo.combustivel === 'etanol' ? 'selected' : ''}>Etanol</option>
              <option value="diesel" ${veiculo.combustivel === 'diesel' ? 'selected' : ''}>Diesel</option>
              <option value="eletrico" ${veiculo.combustivel === 'eletrico' ? 'selected' : ''}>Elétrico</option>
              <option value="hibrido" ${veiculo.combustivel === 'hibrido' ? 'selected' : ''}>Híbrido</option>
            </select>
          </div>
          <div class="form-group">
            <label>KM Atual</label>
            <input type="number" id="veic-km_atual" value="${veiculo.km_atual || ''}" placeholder="0">
          </div>
        </div>
        <div class="form-group">
          <label>Notas</label>
          <textarea id="veic-notas" placeholder="Observações sobre o veículo">${veiculo.notas || ''}</textarea>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          <button class="btn btn-primary" onclick="Veiculos.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `, { wide: true });
  },

  async salvar(id) {
    const clienteId = document.getElementById('veic-cliente_id').value;
    if (!clienteId) {
      Toast.warning('Selecione um cliente!');
      return;
    }

    const dados = {
      cliente_id: parseInt(clienteId),
      marca: document.getElementById('veic-marca').value,
      modelo: document.getElementById('veic-modelo').value,
      ano: document.getElementById('veic-ano').value,
      placa: document.getElementById('veic-placa').value.toUpperCase(),
      motor: document.getElementById('veic-motor').value,
      cor: document.getElementById('veic-cor').value,
      chassi: document.getElementById('veic-chassi').value,
      combustivel: document.getElementById('veic-combustivel').value,
      km_atual: parseFloat(document.getElementById('veic-km_atual').value) || 0,
      notas: document.getElementById('veic-notas').value,
    };

    try {
      if (id) {
        await electronAPI.veiculos.atualizar(id, dados);
        Toast.success('Veículo atualizado!');
      } else {
        await electronAPI.veiculos.criar(dados);
        Toast.success('Veículo cadastrado!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar veículo');
      console.error(err);
    }
  },

  excluir(id, placa) {
    Modal.confirm('Excluir Veículo', `Deseja realmente excluir o veículo "${placa}"?`, async () => {
      try {
        await electronAPI.veiculos.excluir(id);
        Toast.success('Veículo excluído!');
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir veículo');
      }
    });
  }
};
