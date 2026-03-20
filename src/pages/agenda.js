// ============ AGENDA PAGE ============
const Agenda = {
  calendar: null,

  async render() {
    const main = document.getElementById('main-content');

    main.innerHTML = `
      <div class="fade-in">
        <div class="page-header">
          <div>
            <h1 class="page-title">Agenda</h1>
            <p class="page-subtitle">Calendário de agendamentos</p>
          </div>
          <button class="btn btn-primary" onclick="Agenda.openForm()">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Novo Evento
          </button>
        </div>
        <div class="card">
          <div id="calendar-container"></div>
        </div>
      </div>
    `;

    // Wait for DOM
    setTimeout(() => this.initCalendar(), 100);
  },

  async initCalendar() {
    const container = document.getElementById('calendar-container');
    if (!container) return;

    const eventos = await electronAPI.eventos.listar({});

    this.calendar = new FullCalendar.Calendar(container, {
      initialView: 'dayGridMonth',
      locale: 'pt-br',
      height: 'auto',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,listWeek'
      },
      buttonText: {
        today: 'Hoje',
        month: 'Mês',
        week: 'Semana',
        list: 'Lista'
      },
      events: eventos.map(e => ({
        id: e.id.toString(),
        title: e.titulo,
        start: e.data_inicio,
        end: e.data_fim,
        backgroundColor: e.cor || '#3b82f6',
        borderColor: e.cor || '#3b82f6',
        extendedProps: { descricao: e.descricao }
      })),
      eventClick: (info) => {
        this.detalhar(parseInt(info.event.id));
      },
      dateClick: (info) => {
        this.openForm(null, info.dateStr);
      },
    });

    this.calendar.render();
  },

  async openForm(id = null, dateStr = null) {
    let evento = {
      titulo: '',
      descricao: '',
      data_inicio: dateStr ? `${dateStr}T08:00` : '',
      data_fim: dateStr ? `${dateStr}T09:00` : '',
      cor: '#3b82f6'
    };

    if (id) {
      const ev = await electronAPI.eventos.listar({});
      const found = ev.find(e => e.id === id);
      if (found) evento = found;
    }

    const formatDatetime = (dt) => {
      if (!dt) return '';
      return dt.replace(' ', 'T').slice(0, 16);
    };

    Modal.open(`
      <div class="modal-header">
        <h2>${id ? 'Editar' : 'Novo'} Evento</h2>
        <button class="modal-close" onclick="Modal.close()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Título</label>
          <input type="text" id="evt-titulo" value="${evento.titulo || ''}" placeholder="Título do evento">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Início</label>
            <input type="datetime-local" id="evt-inicio" value="${formatDatetime(evento.data_inicio)}">
          </div>
          <div class="form-group">
            <label>Fim</label>
            <input type="datetime-local" id="evt-fim" value="${formatDatetime(evento.data_fim)}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Cor</label>
            <input type="color" id="evt-cor" value="${evento.cor || '#3b82f6'}" style="height:40px;padding:4px">
          </div>
          <div class="form-group">
            <label>Descrição</label>
            <input type="text" id="evt-descricao" value="${evento.descricao || ''}" placeholder="Descrição">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
          ${id ? `<button class="btn btn-danger" onclick="Agenda.excluir(${id})">Excluir</button>` : ''}
          <button class="btn btn-primary" onclick="Agenda.salvar(${id || 'null'})">Salvar</button>
        </div>
      </div>
    `);
  },

  async salvar(id) {
    const dados = {
      titulo: document.getElementById('evt-titulo').value,
      descricao: document.getElementById('evt-descricao').value,
      data_inicio: document.getElementById('evt-inicio').value,
      data_fim: document.getElementById('evt-fim').value,
      cor: document.getElementById('evt-cor').value,
    };

    if (!dados.data_inicio || !dados.data_fim) {
      Toast.warning('Preencha as datas!');
      return;
    }

    try {
      if (id) {
        await electronAPI.eventos.atualizar(id, dados);
        Toast.success('Evento atualizado!');
      } else {
        await electronAPI.eventos.criar(dados);
        Toast.success('Evento criado!');
      }
      Modal.close();
      this.render();
    } catch (err) {
      Toast.error('Erro ao salvar evento');
    }
  },

  async detalhar(id) {
    this.openForm(id);
  },

  excluir(id) {
    Modal.confirm('Excluir Evento', 'Deseja excluir este evento?', async () => {
      try {
        await electronAPI.eventos.excluir(id);
        Toast.success('Evento excluído!');
        Modal.close();
        this.render();
      } catch (err) {
        Toast.error('Erro ao excluir');
      }
    });
  }
};
