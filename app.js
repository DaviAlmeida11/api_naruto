

function extractString(value) {
  if (value === null || value === undefined) return null;


  if (typeof value === 'string') {
    const s = value.trim();
    return s === '' ? null : s;
  }

 
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    const parts = value
      .map(v => extractString(v))
      .filter(Boolean);
    return parts.length ? parts.join(' • ') : null;
  }

  // object -> tentar chaves comuns
  if (typeof value === 'object') {
    const keysToCheck = ['name', 'nome', 'title', 'fullName', 'label', 'description', 'summary'];
    for (const k of keysToCheck) {
      if (value[k]) {
        const s = extractString(value[k]);
        if (s) return s;
      }
    }


    try {
      const raw = JSON.stringify(value);
      return raw.length > 100 ? raw.slice(0, 97) + '...' : raw;
    } catch (e) {
      return null;
    }
  }

  return null;
}



async function buscarPersonagem(nome) {
  const url = 'https://naruto-br-api.site/characters';
  try {
    const resposta = await fetch(url);
    const dados = await resposta.json();
    if (!Array.isArray(dados)) {
      console.error('Erro: formato inesperado da API de personagens.');
      return null;
    }
    const personagem = dados.find(p => {
      if (!p) return false;
      const possibleNames = [p.name, p.nome, p.title, p.fullName].map(extractString).filter(Boolean);
      return possibleNames.some(n => n.toLowerCase().includes(nome.toLowerCase()));
    });
    return personagem || null;
  } catch (erro) {
    console.error('Erro ao buscar personagem:', erro);
    return null;
  }
}

function mostrarPersonagem(personagem) {
  const box = document.getElementById('api-content');
  if (!box) {
    console.error('Elemento #api-content não encontrado no DOM.');
    return;
  }
  box.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'character-card';
  const nome = extractString(personagem.name) || extractString(personagem.nome) || extractString(personagem.title) || 'Desconhecido';
  const imagem = extractString(personagem.profile_image) || (Array.isArray(personagem.images) && personagem.images[0]) || '';
  const descricao = extractString(personagem.summary) || extractString(personagem.description) || extractString(personagem.about) || extractString(personagem.info?.bio) || 'Descrição não disponível.';
  const pai = extractString(personagem.father) || extractString(personagem.family?.father) || extractString(personagem.parent?.father) || 'Desconhecido';
  const mae = extractString(personagem.mother) || extractString(personagem.family?.mother) || extractString(personagem.parent?.mother) || 'Desconhecida';
  const aldeia = extractString(personagem.village) || extractString(personagem.vila) || extractString(personagem.location) || 'Desconhecida';
  const rank = extractString(personagem.rank) || 'Não informado';
  const poder = extractString(personagem.power) || 'Desconhecido';
  const jutsusArray = personagem.jutsus || personagem.jutsu || [];
  const jutsusHTML = (Array.isArray(jutsusArray) ? jutsusArray : [])
    .map(j => {
      const txt = extractString(j);
      return txt ? `<span class="jutsu-tag">${txt}</span>` : '';
    })
    .filter(Boolean)
    .join('');

  card.innerHTML = `
    <h2>${nome} (Personagem)</h2>
    ${imagem ? `<img src="${imagem}" alt="${nome}" class="foto-personagem">` : ''}
    
    <div class="info-section">
      <h3>Descrição</h3>
      <p>${descricao}</p>
    </div>

    <div class="info-section">
      <h3>Aldeia</h3>
      <p>${aldeia}</p>
    </div>

    <div class="info-section">
      <h3>Rank / Poder</h3>
      <p>Rank: ${rank} • Poder: ${poder}</p>
    </div>

    <div class="info-section">
      <h3>Jutsus</h3>
      <div class="jutsu-list">
        ${jutsusHTML || '<p>Nenhum jutsu listado.</p>'}
      </div>
    </div>
    
    <div class="info-section">
      <h3>Parentesco</h3>
      <p>Pai: ${pai} • Mãe: ${mae}</p>
    </div>
  `;

  box.appendChild(card);
}



async function buscarAldeia(nome) {
  const url = 'https://naruto-br-api.site/villages';

  try {
    const resposta = await fetch(url);
    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
      console.error('Erro: formato inesperado da API de aldeias.');
      return null;
    }

    const aldeia = dados.find(v => {
      if (!v) return false;
      const possibleNames = [v.name, v.nome, v.title].map(extractString).filter(Boolean);
      return possibleNames.some(n => n.toLowerCase().includes(nome.toLowerCase()));
    });

    return aldeia || null;

  } catch (erro) {
    console.error('Erro ao buscar aldeia:', erro);
    return null;
  }
}



function mostrarAldeia(aldeia) {
  const box = document.getElementById('api-content');
  if (!box) {
    console.error('Elemento #api-content não encontrado no DOM.');
    return;
  }
  box.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'character-card'; 

  // Extrair campos: name, symbol (como imagem)
  const nome = extractString(aldeia.name) || 'Desconhecida';
  const imagem = extractString(aldeia.symbol) || extractString(aldeia.image) || '';
  
  // Extração de Descrição (mantida a lógica robusta)
  let descricao = extractString(aldeia.summary) || extractString(aldeia.description) || extractString(aldeia.about);

  if (!descricao) {
    const ignoredKeys = ['name', 'nome', 'title', 'symbol', 'image', 'characters', 'kage', 'leader', 'country', 'nacao', 'id'];
    for (const key in aldeia) {
        if (Object.prototype.hasOwnProperty.call(aldeia, key) && !ignoredKeys.includes(key.toLowerCase())) {
            const potentialDesc = extractString(aldeia[key]);
            if (potentialDesc && potentialDesc.length > 10) { 
                descricao = potentialDesc;
                break;
            }
        }
    }
  }
  descricao = descricao || 'Descrição não disponível.';


  const personagensArray = aldeia.characters || [];
  const personagensHTML = (Array.isArray(personagensArray) ? personagensArray : [])
    .map(p => {
      const nomePersonagem = extractString(p.name); 
      return nomePersonagem ? `<span class="jutsu-tag">${nomePersonagem}</span>` : '';
    })
    .filter(Boolean)
    .join('');

  card.innerHTML = `
    <h2>${nome} (Aldeia Oculta)</h2>
    ${imagem ? `<img src="${imagem}" alt="Símbolo de ${nome}" class="foto-personagem">` : ''}
    
    <div class="info-section">
      <h3>Descrição da Vila</h3>
      <p>${descricao}</p>
    </div>

    <div class="info-section">
      <h3>Membros Conhecidos</h3>
      <div class="jutsu-list">
        ${personagensHTML || '<p>Nenhum membro listado.</p>'}
      </div>
    </div>
  `;

  box.appendChild(card);
}



async function buscarEExibir(nome) {
  const box = document.getElementById('api-content');
  box.innerHTML = '<p>Buscando...</p>';

  const personagem = await buscarPersonagem(nome);
  if (personagem) {
    console.log('DEBUG: Personagem encontrado:', personagem);
    mostrarPersonagem(personagem);
    return;
  }

  const aldeia = await buscarAldeia(nome);
  if (aldeia) {
    console.log('DEBUG: Aldeia encontrada:', aldeia);
    mostrarAldeia(aldeia);
    return;
  }

  box.innerHTML = `<p>Personagem ou Aldeia não encontrado(a) para: <b>${nome}</b>.</p>`;
  alert(`"${nome}" não encontrado(a). Tente outro nome.`);
}



document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('search-input');
  const botao = document.querySelector('.search-button');

  const onSearch = () => {
    const nome = input.value.trim();
    if (nome) buscarEExibir(nome);
  };

  botao?.addEventListener('click', onSearch);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  });

  const box = document.getElementById('api-content');
  if (box) {
    box.innerHTML = '<p>Digite o nome de um Personagem ou de uma Aldeia (ex: "Naruto" ou "Konoha") e clique em Buscar.</p>';
  }
});

function mostrarHokages(aldeia) {
  const box = document.getElementById('api-content');
  if (!box) {
    console.error('Elemento #api-content não encontrado no DOM.');
    return;
  }
  box.innerHTML = '';

  // Verifica se é Konoha
  const nomeAldeia = extractString(aldeia.name) || 'Desconhecida';
  if (!/konoha|folha/i.test(nomeAldeia)) {
    box.innerHTML = `<p>A aldeia "${nomeAldeia}" não possui Hokages.</p>`;
    return;
  }

  const card = document.createElement('div');
  card.className = 'character-card';

  const imagem = extractString(aldeia.symbol) || extractString(aldeia.image) || '';
  const descricao = extractString(aldeia.summary) || 'Aldeia da Folha, lar dos lendários Hokages.';

  // Extrai apenas os Hokages
  const hokages = aldeia.kage || aldeia.leader || [];
  const listaHokages = (Array.isArray(hokages) ? hokages : [])
    .map(h => {
      const nome = extractString(h.name);
      const img = extractString(h.image) || '';
      return nome
        ? `
        <div class="hokage-card">
          ${img ? `<img src="${img}" alt="${nome}" class="foto-personagem">` : ''}
          <span class="jutsu-tag">${nome}</span>
        </div>
        `
        : '';
    })
    .filter(Boolean)
    .join('');

  card.innerHTML = `
    <h2>${nomeAldeia} - Hokages</h2>
    ${imagem ? `<img src="${imagem}" alt="Símbolo de ${nomeAldeia}" class="foto-personagem">` : ''}
    
    <div class="info-section">
      <h3>Descrição</h3>
      <p>${descricao}</p>
    </div>

    <div class="info-section">
      <h3>Hokages Conhecidos</h3>
      <div class="jutsu-list">
        ${listaHokages || '<p>Nenhum Hokage encontrado.</p>'}
      </div>
    </div>
  `;

  box.appendChild(card);
}


// Substitui no fluxo de busca
async function buscarEExibir(nome) {
  const box = document.getElementById('api-content');
  box.innerHTML = '<p>Buscando...</p>';

  const personagem = await buscarPersonagem(nome);
  if (personagem) {
    mostrarPersonagem(personagem);
    return;
  }

  const aldeia = await buscarAldeia(nome);
  if (aldeia) {
    mostrarHokages(aldeia); // <-- aqui alteramos
    return;
  }

  box.innerHTML = `<p>Personagem ou Aldeia não encontrado(a) para: <b>${nome}</b>.</p>`;
  alert(`"${nome}" não encontrado(a). Tente outro nome.`);
}


document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('search-input');
  const botao = document.querySelector('.search-button');

  const onSearch = () => {
    const nome = input.value.trim();
    if (nome) buscarEExibir(nome);
  };

  botao?.addEventListener('click', onSearch);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onSearch();
  });

  const box = document.getElementById('api-content');
  if (box) {
    box.innerHTML = '<p>Digite "Konoha" ou "Folha" para ver todos os Hokages.</p>';
  }
});