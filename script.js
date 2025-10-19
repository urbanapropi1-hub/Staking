// Lista de tokens predefinidos con CoinGecko IDs, incluyendo USDC y SOL
const tokensPredefinidos = [
  { nombre: 'GTC', coingeckoId: 'gitcoin', precioSugerido: 0.30, apysSugeridos: '1.13,0.8' },
  { nombre: 'ETH', coingeckoId: 'ethereum', precioSugerido: 3000, apysSugeridos: '3,4,5' },
  { nombre: 'BTC', coingeckoId: 'bitcoin', precioSugerido: 60000, apysSugeridos: '2,3,4' },
  { nombre: 'CRV', coingeckoId: 'curve-dao-token', precioSugerido: 0.25, apysSugeridos: '10,15' },
  { nombre: 'ADA', coingeckoId: 'cardano', precioSugerido: 0.40, apysSugeridos: '4,5,6' },
  { nombre: 'USDC', coingeckoId: 'usd-coin', precioSugerido: 1.0, apysSugeridos: '4,6' },
  { nombre: 'SOL', coingeckoId: 'solana', precioSugerido: 150, apysSugeridos: '5,7' }
];

let tokenCount = 0;

// Función para añadir un nuevo token al formulario
function addToken(tokenData = {}) {
  console.log('Añadiendo nuevo token...');
  const container = document.getElementById('tokensContainer');
  if (!container) {
    console.error('Contenedor tokensContainer no encontrado');
    return;
  }
  const tokenSection = document.createElement('div');
  tokenSection.className = 'tokenSection';
  tokenSection.id = `token-${tokenCount}`;

  const tokenOptions = tokensPredefinidos.map(t => 
    `<option value="${t.nombre}" ${tokenData.nombre === t.nombre ? 'selected' : ''}>${t.nombre}</option>`
  ).join('');

  tokenSection.innerHTML = `
    <label>Token:</label><br>
    <select class="tokenSelect" onchange="updateSuggestions(this)">
      <option value="custom">Personalizado</option>
      ${tokenOptions}
    </select>
    <input type="text" class="customToken" placeholder="Nombre del token (si personalizado)" 
           value="${tokenData.nombre && !tokensPredefinidos.some(t => t.nombre === tokenData.nombre) ? tokenData.nombre : ''}" 
           style="display: ${tokenData.nombre && !tokensPredefinidos.some(t => t.nombre === tokenData.nombre) ? 'block' : 'none'};"><br><br>

    <label>Cantidad:</label><br>
    <input type="number" class="principal" value="${tokenData.principal || 1000}" required><br><br>

    <label>APYs en % (separados por comas, ej. 1.13,0.8):</label><br>
    <input type="text" class="apys" value="${tokenData.apys || tokensPredefinidos.find(t => t.nombre === tokenData.nombre)?.apysSugeridos || '1.0'}" required><br><br>

    <label>Precio en USD:</label><br>
    <input type="number" step="0.01" class="precio" value="${tokenData.precio || tokensPredefinidos.find(t => t.nombre === tokenData.nombre)?.precioSugerido || 1.0}" required><br><br>

    <button type="button" class="removeTokenBtn" onclick="this.parentElement.remove()">Eliminar Token</button>
  `;

  container.appendChild(tokenSection);
  tokenCount++;
  console.log(`Token añadido: token-${tokenCount-1}`);
}

// Actualizar sugerencias cuando se selecciona un token
function updateSuggestions(select) {
  console.log('Actualizando sugerencias para token:', select.value);
  const tokenSection = select.parentElement;
  const selectedToken = select.value;
  const customInput = tokenSection.querySelector('.customToken');
  const apysInput = tokenSection.querySelector('.apys');
  const precioInput = tokenSection.querySelector('.precio');

  if (selectedToken === 'custom') {
    customInput.style.display = 'block';
    customInput.required = true;
    apysInput.value = '1.0';
    precioInput.value = '1.0';
  } else {
    customInput.style.display = 'none';
    customInput.required = false;
    const tokenData = tokensPredefinidos.find(t => t.nombre === selectedToken);
    apysInput.value = tokenData.apysSugeridos;
    precioInput.value = tokenData.precioSugerido;
  }
}

// Función asíncrona para fetch precios reales de CoinGecko
async function fetchRealPrices() {
  console.log('Fetching precios reales...');
  const tokenSections = document.querySelectorAll('.tokenSection');
  const ids = [];
  const sectionMap = new Map();

  tokenSections.forEach(section => {
    const tokenSelect = section.querySelector('.tokenSelect').value;
    if (tokenSelect !== 'custom') {
      const tokenData = tokensPredefinidos.find(t => t.nombre === tokenSelect);
      if (tokenData && tokenData.coingeckoId) {
        ids.push(tokenData.coingeckoId);
        sectionMap.set(tokenData.coingeckoId, section);
      }
    }
  });

  if (ids.length === 0) {
    alert('No hay tokens predefinidos para actualizar precios.');
    return;
  }

  try {
    const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd`);
    if (!response.ok) throw new Error('Error en la API de CoinGecko');
    const data = await response.json();

    ids.forEach(id => {
      const precio = data[id]?.usd;
      if (precio) {
        const section = sectionMap.get(id);
        const precioInput = section.querySelector('.precio');
        precioInput.value = precio.toFixed(2);
        console.log(`Precio actualizado para ${id}: $${precio}`);
      }
    });
    alert('Precios actualizados exitosamente!');
  } catch (error) {
    console.error('Error fetching precios:', error);
    alert('Error al obtener precios: ' + error.message + '. Usa valores manuales.');
  }
}

// Añadir token inicial
addToken({ nombre: 'GTC', principal: 1000, apys: '1.13,0.8', precio: 0.30 });

// Botones para añadir tokens y actualizar precios
document.addEventListener('DOMContentLoaded', () => {
  const addTokenBtn = document.getElementById('addTokenBtn');
  if (addTokenBtn) {
    console.log('Botón Añadir Token encontrado');
    addTokenBtn.addEventListener('click', () => {
      console.log('Botón Añadir Token clickeado');
      addToken();
    });
  } else {
    console.error('Botón Añadir Token no encontrado');
    alert('Error: Botón Añadir Token no encontrado. Revisa el HTML.');
  }

  const updatePricesBtn = document.getElementById('updatePricesBtn');
  if (updatePricesBtn) {
    updatePricesBtn.addEventListener('click', fetchRealPrices);
  } else {
    console.error('Botón Actualizar Precios no encontrado');
  }
});

// Procesar formulario
document.getElementById('stakingForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const dias = parseInt(document.getElementById('dias').value);
  if (isNaN(dias)) {
    alert('Por favor, ingresa un número válido de días.');
    return;
  }

  const tokens = [];
  let capitalInicialTotalUSD = 0;
  const tokenSections = document.querySelectorAll('.tokenSection');

  tokenSections.forEach(section => {
    const tokenSelect = section.querySelector('.tokenSelect').value;
    const customToken = section.querySelector('.customToken').value;
    const principal = parseFloat(section.querySelector('.principal').value);
    const apys = section.querySelector('.apys').value.split(',').map(val => parseFloat(val.trim()));
    const precio = parseFloat(section.querySelector('.precio').value);

    if (tokenSelect === 'custom' && !customToken) {
      alert('Por favor, ingresa un nombre para el token personalizado.');
      return;
    }
    if (isNaN(principal) || isNaN(precio) || apys.some(isNaN)) {
      alert('Por favor, ingresa datos numéricos válidos.');
      return;
    }

    const tokenNombre = tokenSelect === 'custom' ? customToken : tokenSelect;
    tokens.push({ token: tokenNombre, principal, apys, precio });
    capitalInicialTotalUSD += principal * precio;
  });

  if (tokens.length === 0) {
    alert('Añade al menos un token.');
    return;
  }

  const datasets = [];
  let resultadosHtml = '';
  const colores = ['green', 'blue', 'red', 'purple', 'orange', 'cyan', 'magenta', 'yellow'];
  let colorIndex = 0;

  tokens.forEach(tokenData => {
    const { token, principal, apys, precio } = tokenData;
    resultadosHtml += `<h3>${token}</h3>`;

    apys.forEach(apy => {
      const tasaDiaria = apy / 100 / 365;
      const montosDiariosToken = [];
      const montosDiariosUSD = [];
      for (let dia = 0; dia <= dias; dia++) {
        const montoToken = principal * Math.pow(1 + tasaDiaria, dia);
        montosDiariosToken.push(Math.round(montoToken * 100) / 100);
        const montoUSD = montoToken * precio;
        montosDiariosUSD.push(Math.round(montoUSD * 100) / 100);
      }
      const recompensasToken = montosDiariosToken[montosDiariosToken.length - 1] - principal;
      const recompensasUSD = recompensasToken * precio;

      resultadosHtml += `
        <h4>APY ${apy}%</h4>
        <p>Recompensas: ${recompensasToken.toFixed(2)} ${token}</p>
        <p>Monto total: ${(principal + recompensasToken).toFixed(2)} ${token}</p>
        <p>Recompensas en USD: ≈ $${recompensasUSD.toFixed(2)}</p>
      `;

      datasets.push({
        label: `${token} ${apy}%`,
        data: montosDiariosUSD,
        borderColor: colores[colorIndex % colores.length],
        fill: false,
      });
      colorIndex++;
    });
  });

  document.getElementById('resultados').innerHTML = resultadosHtml;

  datasets.push({
    label: 'Capital inicial total (USD)',
    data: Array(dias + 1).fill(Math.round(capitalInicialTotalUSD * 100) / 100),
    borderColor: 'black',
    borderDash: [5, 5],
    fill: false,
  });

  const ctx = document.getElementById('stakingChart').getContext('2d');
  if (window.myChart) window.myChart.destroy();
  window.myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: Array.from({ length: dias + 1 }, (_, i) => i),
      datasets: datasets
    },
    options: {
      responsive: true,
      scales: {
        x: { title: { display: true, text: 'Días' } },
        y: { title: { display: true, text: 'Valor Total (USD)' } }
      },
      plugins: {
        title: { display: true, text: 'Comparación de Recompensas por Staking en USD' }
      }
    }
  });
});