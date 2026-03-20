// ============ SIDEBAR COMPONENT ============
const Sidebar = {
  currentPage: 'dashboard',

  init() {
    const sidebar = document.getElementById('sidebar');
    sidebar.innerHTML = `
      <div class="sidebar-header">
        <div class="sidebar-brand">
          <div class="sidebar-brand-icon">🔧</div>
          <div class="sidebar-brand-text">
            <h2>Sistema Oficina</h2>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="sidebar-section">
          <div class="sidebar-section-title">Principal</div>
          <div class="sidebar-item" data-page="dashboard" onclick="Sidebar.navigate('dashboard')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            Dashboard
          </div>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Cadastros</div>
          <div class="sidebar-item" data-page="clientes" onclick="Sidebar.navigate('clientes')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Clientes
          </div>
          <div class="sidebar-item" data-page="veiculos" onclick="Sidebar.navigate('veiculos')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
            Veículos
          </div>
          <div class="sidebar-item" data-page="pecas" onclick="Sidebar.navigate('pecas')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            Peças
          </div>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Operações</div>
          <div class="sidebar-item" data-page="orcamentos" onclick="Sidebar.navigate('orcamentos')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            Orçamentos
          </div>
          <div class="sidebar-item" data-page="servicos" onclick="Sidebar.navigate('servicos')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            Ordens de Serviço
          </div>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Financeiro</div>
          <div class="sidebar-item" data-page="custos" onclick="Sidebar.navigate('custos')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            Custos
          </div>
          <div class="sidebar-item" data-page="metas" onclick="Sidebar.navigate('metas')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
            Metas
          </div>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Agenda</div>
          <div class="sidebar-item" data-page="agenda" onclick="Sidebar.navigate('agenda')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            Agenda
          </div>
        </div>
      </nav>

      <div class="sidebar-footer">
        Sistema Oficina © ${new Date().getFullYear()}
      </div>
    `;
  },

  navigate(page) {
    this.currentPage = page;

    // Update active state
    document.querySelectorAll('.sidebar-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Load page
    const pages = {
      dashboard: () => Dashboard.render(),
      clientes: () => Clientes.render(),
      veiculos: () => Veiculos.render(),
      orcamentos: () => Orcamentos.render(),
      servicos: () => Servicos.render(),
      pecas: () => Pecas.render(),
      custos: () => Custos.render(),
      metas: () => Metas.render(),
      agenda: () => Agenda.render(),
    };

    if (pages[page]) {
      pages[page]();
    }
  }
};
