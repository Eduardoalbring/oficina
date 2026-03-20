// ============ TABLE COMPONENT ============
const Table = {
  render({ columns, data, searchPlaceholder, onSearch, filters, actions, emptyMessage, onRowClick }) {
    const searchIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;

    let html = `<div class="table-container">`;

    // Toolbar
    if (searchPlaceholder || filters || actions) {
      html += `<div class="table-toolbar">`;
      html += `<div class="table-search">${searchIcon}<input type="text" placeholder="${searchPlaceholder || 'Buscar...'}" id="table-search-input"></div>`;
      if (filters) {
        html += `<div class="table-filters">${filters}</div>`;
      }
      if (actions) {
        html += `<div class="btn-group">${actions}</div>`;
      }
      html += `</div>`;
    }

    // Table
    html += `<table><thead><tr>`;
    columns.forEach(col => {
      html += `<th style="${col.width ? `width:${col.width}` : ''}">${col.label}</th>`;
    });
    html += `</tr></thead><tbody>`;

    if (!data || data.length === 0) {
      html += `<tr><td colspan="${columns.length}">
        <div class="table-empty">
          <p>${emptyMessage || 'Nenhum registro encontrado'}</p>
        </div>
      </td></tr>`;
    } else {
      data.forEach(row => {
        const rowClass = onRowClick ? 'clickable-row' : '';
        const rowClick = onRowClick ? `onclick="${onRowClick}(${row.id})"` : '';
        html += `<tr class="${rowClass}" ${rowClick}>`;
        columns.forEach(col => {
          const value = col.render ? col.render(row) : (row[col.key] || '-');
          html += `<td>${value}</td>`;
        });
        html += `</tr>`;
      });
    }

    html += `</tbody></table></div>`;
    return html;
  }
};
