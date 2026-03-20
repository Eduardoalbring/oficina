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
            <button class="btn-icon" onclick="event.stopPropagation(); Veiculos.detalhar(${row.id})" title="Detalhes / Manutenção">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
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

    let marcaOptions = '';
    window._fipeMarcas = [];
    try {
      const resp = await fetch('https://parallelum.com.br/fipe/api/v1/carros/marcas');
      const data = await resp.json();
      window._fipeMarcas = data;
      marcaOptions = data.map(m => `<option value="${m.nome}"></option>`).join('');
    } catch(e) {
      console.warn('Erro ao carregar FIPE Marcas', e);
    }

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
            <input type="text" id="veic-marca" value="${veiculo.marca || ''}" list="marcas-list" placeholder="Ex: Volkswagen" oninput="Veiculos.onMarcaInput(this)">
            <datalist id="marcas-list">
              ${marcaOptions}
            </datalist>
          </div>
          <div class="form-group">
            <label>Modelo</label>
            <input type="text" id="veic-modelo" value="${veiculo.modelo || ''}" list="modelos-list" placeholder="Ex: Gol" oninput="Veiculos.onModeloInput(this)">
            <datalist id="modelos-list">
            </datalist>
          </div>
          <div class="form-group">
            <label>Ano</label>
            <input type="text" id="veic-ano" value="${veiculo.ano || ''}" list="anos-list" placeholder="Ex: 2020/2021">
            <datalist id="anos-list"></datalist>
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

    if (veiculo.marca) {
      const mInput = document.getElementById('veic-marca');
      this.onMarcaInput(mInput).then(() => {
        if (veiculo.modelo) {
          const modInput = document.getElementById('veic-modelo');
          this.onModeloInput(modInput);
        }
      });
    }
  },

  async onMarcaInput(input) {
    const val = input.value.trim().toLowerCase();
    const datalist = document.getElementById('modelos-list');
    
    if (!window._fipeMarcas) return;
    const marca = window._fipeMarcas.find(m => m.nome.toLowerCase() === val);
    
    if (marca) {
      window._selectedMarcaCodigo = marca.codigo;
      try {
        const resp = await fetch(`https://parallelum.com.br/fipe/api/v1/carros/marcas/${marca.codigo}/modelos`);
        const data = await resp.json();
        window._fipeModelos = data.modelos || [];
        datalist.innerHTML = window._fipeModelos.map(m => `<option value="${m.nome}"></option>`).join('');
      } catch(e) {
        console.warn('Erro ao carregar FIPE Modelos', e);
      }
    } else {
      window._selectedMarcaCodigo = null;
      window._fipeModelos = [];
      datalist.innerHTML = '';
    }
  },

  async onModeloInput(input) {
    const val = input.value.trim().toLowerCase();
    const anosList = document.getElementById('anos-list');
    const motorInput = document.getElementById('veic-motor');
    
    const motorMatch = val.match(/\b([1-9]\.[0-9])\b/);
    if (motorMatch && !motorInput.value) {
       motorInput.value = motorMatch[1];
    }

    if (!window._fipeModelos || !window._selectedMarcaCodigo) return;
    
    const modelo = window._fipeModelos.find(m => m.nome.toLowerCase() === val);
    
    if (modelo) {
      try {
        const resp = await fetch(`https://parallelum.com.br/fipe/api/v1/carros/marcas/${window._selectedMarcaCodigo}/modelos/${modelo.codigo}/anos`);
        const data = await resp.json();
        
        const uniqueYears = new Set();
        data.forEach(anoObj => {
           let yearStr = anoObj.nome.split(' ')[0];
           if (yearStr === '32000' || yearStr.toLowerCase() === 'zero') yearStr = new Date().getFullYear().toString();
           uniqueYears.add(yearStr);
        });

        const sortedYears = Array.from(uniqueYears).sort((a, b) => b.localeCompare(a));
        
        anosList.innerHTML = sortedYears.map(y => `<option value="${y}"></option>`).join('');
      } catch(e) {
        console.warn('Erro ao carregar FIPE Anos', e);
      }
    } else {
      anosList.innerHTML = '';
    }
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
  },

  async detalhar(id) {
    const veiculo = await electronAPI.veiculos.buscar(id);
    if (!veiculo) return;

    const manutencoes = await electronAPI.manutencoes.listar(id);
    const previsao = await electronAPI.veiculos.previsaoManutencao(id);

    const mediaKm = veiculo.media_km_dia ? veiculo.media_km_dia.toFixed(1) : '0';

    let servicosHtml = '';
    if (veiculo.servicos && veiculo.servicos.length > 0) {
      servicosHtml = veiculo.servicos.map(s => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between">
          <div><strong>${s.titulo || 'Serviço'}</strong> <span style="font-size:0.85em; color:var(--text-muted)">(${Helpers.formatDate(s.criado_em)})</span></div>
          <div>${Helpers.getStatusBadge(s.status)}</div>
        </div>
      `).join('');
    } else {
      servicosHtml = '<p style="color:var(--text-muted)">Nenhum serviço registrado</p>';
    }

    let manutHtml = '';
    if (manutencoes && manutencoes.length > 0) {
      manutHtml = manutencoes.map(m => {
        const p = previsao.alertas.find(a => a.manutencao.id === m.id);
        const status = p ? (p.status === 'vencido' ? '<span class="badge danger">Vencido</span>' : '<span class="badge warning">Próximo</span>') : '<span class="badge success">OK</span>';
        const previsaoText = p ? `Previsão: ${Helpers.formatDate(p.dataVencimentoEstimada)} (${p.motivo})` : 'No prazo';
        
        return `
        <div style="padding:12px; border:1px solid var(--border-color); border-radius:var(--radius-sm); margin-bottom:8px; display:flex; justify-content:space-between; align-items:center">
          <div>
            <div style="font-weight:500; margin-bottom:4px">${m.descricao} ${status}</div>
            <div style="font-size:0.85em; color:var(--text-muted)">
              Realizado em: ${Helpers.formatDate(m.data_registro)} (${m.km_registro} km)<br>
              Validade: ${m.validade_meses ? m.validade_meses + ' meses ' : ''}${m.validade_km ? m.validade_km + ' km' : ''}<br>
              <strong style="color:var(--text-primary)">${previsaoText}</strong>
            </div>
          </div>
          <button class="btn-icon danger" onclick="Veiculos.excluirManutencao(${m.id}, ${id})" title="Remover Regra">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>`;
      }).join('');
    } else {
      manutHtml = '<p style="color:var(--text-muted)">Nenhuma regra de manutenção configurada.</p>';
    }

    Modal.open(`
      <div class="modal-header">
        <h2>${veiculo.marca} ${veiculo.modelo} - ${veiculo.placa}</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body" style="display:flex; gap:20px; flex-direction:column">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px">
          <div style="background:var(--bg-input); padding:16px; border-radius:var(--radius-md)">
            <h3 style="margin-bottom:12px; font-size:1.1em">Métrica Inteligente</h3>
            <div style="font-size:2em; font-weight:700; color:var(--primary-color)">${mediaKm} <span style="font-size:0.4em; color:var(--text-muted)">km/dia</span></div>
            <div style="font-size:0.9em; color:var(--text-secondary); margin-top:4px">
              Baseado no histórico de atualizações.<br>Atual: ${veiculo.km_atual} km
            </div>
          </div>
          <div>
            <h3 style="margin-bottom:12px; font-size:1.1em; border-bottom:1px solid var(--border-color); padding-bottom:8px">Histórico Recente</h3>
            <div style="max-height:150px; overflow-y:auto">
              ${servicosHtml}
            </div>
          </div>
        </div>

        <hr class="section-divider">

        <div>
          <h3 style="margin-bottom:12px; font-size:1.1em; display:flex; justify-content:space-between; align-items:center">
            Manutenções Programadas
          </h3>
          <div style="margin-bottom:16px; background:var(--bg-color); padding:16px; border-radius:var(--radius-md); border:1px solid var(--border-color)">
            <h4 style="margin-bottom:8px; font-size:0.9em; color:var(--text-secondary)">Adicionar Nova Regra</h4>
            <div class="form-row-3" style="align-items:end">
              <div class="form-group">
                <label>Serviço / Peça</label>
                <input type="text" id="manut-desc" placeholder="Ex: Troca de Óleo">
              </div>
              <div class="form-group">
                <label>Realizado em (Data)</label>
                <input type="date" id="manut-data" value="${new Date().toISOString().split('T')[0]}">
              </div>
              <div class="form-group">
                <label>Realizado com (KM)</label>
                <input type="number" id="manut-km" value="${veiculo.km_atual || 0}">
              </div>
            </div>
            <div class="form-row" style="align-items:end; margin-top:12px">
              <div class="form-group" style="flex:1">
                <label>Validade (Meses)</label>
                <input type="number" id="manut-val-meses" placeholder="Ex: 6">
              </div>
              <div style="padding-bottom:12px; color:var(--text-muted); margin:0 8px">OU</div>
              <div class="form-group" style="flex:1">
                <label>Validade (KM)</label>
                <input type="number" id="manut-val-km" placeholder="Ex: 10000">
              </div>
              <button class="btn btn-primary" onclick="Veiculos.addManutencao(${id})" style="margin-left:16px">Salvar Regra</button>
            </div>
          </div>

          <div id="manutencoes-lista">
            ${manutHtml}
          </div>
        </div>
      </div>
    `, { wide: true });
  },

  async addManutencao(veiculoId) {
    const desc = document.getElementById('manut-desc').value;
    const dataReg = document.getElementById('manut-data').value;
    const kmReg = parseFloat(document.getElementById('manut-km').value);
    const valMeses = parseInt(document.getElementById('manut-val-meses').value);
    const valKm = parseFloat(document.getElementById('manut-val-km').value);

    if (!desc || !dataReg || isNaN(kmReg)) {
      Toast.warning('Preencha a descrição, data e KM atual!');
      return;
    }
    if (isNaN(valMeses) && isNaN(valKm)) {
      Toast.warning('Informe a validade em meses OU em quilometragem (ou ambos).');
      return;
    }

    try {
      await electronAPI.manutencoes.criar({
        veiculo_id: veiculoId,
        descricao: desc,
        data_registro: dataReg,
        km_registro: kmReg,
        validade_meses: isNaN(valMeses) ? null : valMeses,
        validade_km: isNaN(valKm) ? null : valKm
      });
      Toast.success('Regra adicionada!');
      this.detalhar(veiculoId);
    } catch(e) {
      console.error(e);
      Toast.error('Erro ao adicionar regra');
    }
  },

  async excluirManutencao(idManut, veiculoId) {
    Modal.confirm('Remover Regra', 'Deseja remover esta regra de manutenção?', async () => {
      try {
        await electronAPI.manutencoes.excluir(idManut);
        Toast.success('Regra removida');
        this.detalhar(veiculoId);
      } catch(e) {
        Toast.error('Erro ao remover');
      }
    });
  }
};
