// ============ MODAL COMPONENT ============
const Modal = {
  open(content, options = {}) {
    const overlay = document.getElementById('modal-overlay');
    const container = document.getElementById('modal-container');
    container.className = 'modal' + (options.wide ? ' modal-wide' : '');
    container.innerHTML = content;
    overlay.classList.add('active');

    // Close on overlay click
    overlay.onclick = (e) => {
      if (e.target === overlay) this.close();
    };

    // Close on Escape
    document.addEventListener('keydown', this._escHandler);
  },

  close() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('active');
    document.removeEventListener('keydown', this._escHandler);
  },

  _escHandler(e) {
    if (e.key === 'Escape') Modal.close();
  },

  confirm(title, message, onConfirm) {
    this.open(`
      <div class="modal-body">
        <div class="confirm-content">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <h3>${title}</h3>
          <p>${message}</p>
          <div class="confirm-actions">
            <button class="btn btn-outline" onclick="Modal.close()">Cancelar</button>
            <button class="btn btn-danger" id="confirm-btn">Confirmar</button>
          </div>
        </div>
      </div>
    `);

    document.getElementById('confirm-btn').onclick = () => {
      onConfirm();
      this.close();
    };
  }
};
