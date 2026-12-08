const API_URL = 'https://whoami-api-beta.vercel.app/api/whoami';

function injectHtml(container, htmlString) {
  container.innerHTML = htmlString;

  // Re-execute <script> tags if present inside injected HTML snippets
  container.querySelectorAll('script').forEach((oldScript) => {
    const newScript = document.createElement('script');
    [...oldScript.attributes].forEach((attr) => newScript.setAttribute(attr.name, attr.value));
    newScript.textContent = oldScript.textContent;
    oldScript.replaceWith(newScript);
  });
}

async function loadIdentity() {
  const panelEl = document.getElementById('clue-panel');
  const seedEl = document.getElementById('seed-tag');

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Request failed');

    const data = await response.json();
    seedEl.textContent = data.seed || '---- -- --';
    panelEl.innerHTML = '';

    if (!Array.isArray(data.clues) || data.clues.length === 0) {
      panelEl.innerHTML = `
        <div class="clue-item">
          <span class="clue-label">STATUS</span>
          <span class="clue-value">No data</span>
        </div>`;
      return;
    }

    data.clues.forEach((item) => {
      const block = document.createElement('div');
      block.className = 'clue-item';

      const label = document.createElement('span');
      label.className = 'clue-label';
      label.textContent = item.label;

      const value = document.createElement('div');
      value.className = 'clue-value';

      if (item.type === 'html') {
        value.classList.add('is-html');
        injectHtml(value, item.value);
      } else {
        value.textContent = item.value;
      }

      block.appendChild(label);
      block.appendChild(value);
      panelEl.appendChild(block);
    });
  } catch (err) {
    seedEl.textContent = 'OFFLINE';
    panelEl.innerHTML = `
      <div class="clue-item">
        <span class="clue-label">ERROR</span>
        <span class="clue-value">Unavailable</span>
      </div>`;
  }
}

loadIdentity();
