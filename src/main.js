const SEED_PRODUCTS = [
  { product_name: "Wayona Nylon Braided USB Cable", category: "Computers&Accessories", discounted_price: 399 },
  { product_name: "Ambrane 60W Fast Charging Cable", category: "Computers&Accessories", discounted_price: 199 },
  { product_name: "Sounce Fast Phone Charging Cable", category: "Computers&Accessories", discounted_price: 199 },
  { product_name: "boAt Deuce USB 300 2-in-1 Cable", category: "Computers&Accessories", discounted_price: 329 },
  { product_name: "Portronics Konnect L 1.2M Cable", category: "Computers&Accessories", discounted_price: 154 },
  { product_name: "pTron Solero TB301 Type-C Cable", category: "Computers&Accessories", discounted_price: 149 },
  { product_name: "boAt Micro USB 55 Tangle-free Cable", category: "Computers&Accessories", discounted_price: 176.63 },
  { product_name: "MI USB Type-C Braided Cable", category: "Computers&Accessories", discounted_price: 229 },
  { product_name: "TP-Link USB WiFi Adapter TL-WN725N", category: "Computers&Accessories", discounted_price: 499 },
  { product_name: "Durability USB Cable 1.5m", category: "Computers&Accessories", discounted_price: 299 },
  { product_name: "Zebronics Zeb-Companion 107 Combo", category: "Computers&Accessories", discounted_price: 999 },
  { product_name: "Logitech B170 Wireless Mouse", category: "Computers&Accessories", discounted_price: 595 },
  { product_name: "Wipro 9W LED Smart Bulb B22", category: "Home&Kitchen", discounted_price: 549 },
  { product_name: "Philips HD2582/00 Sandwich Maker", category: "Home&Kitchen", discounted_price: 1399 },
  { product_name: "Prestige Delight 1.0L Kettle", category: "Home&Kitchen", discounted_price: 649 },
  { product_name: "Crompton Arno Neo 15L Water Heater", category: "Home&Kitchen", discounted_price: 5699 },
  { product_name: "boAt Rockerz 255 Pro+ Neckband", category: "Electronics", discounted_price: 1299 },
  { product_name: "JBL Go 2 Bluetooth Speaker", category: "Electronics", discounted_price: 1799 },
  { product_name: "SanDisk Ultra 64GB USB 3.0 Flash Drive", category: "Electronics", discounted_price: 479 },
  { product_name: "Amazon Basics HDMI Cable 2.0", category: "Electronics", discounted_price: 279 }
];

function buildDataset(targetSize, scenario) {
  let seed = 4219 + targetSize;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const arr = [];
  for (let i = 0; i < targetSize; i++) {
    const src = SEED_PRODUCTS[i % SEED_PRODUCTS.length];
    arr.push({
      product_name: `${src.product_name} #${i + 1}`,
      category: src.category,
      discounted_price: Number(src.discounted_price)
    });
  }

  if (scenario === "almost_sorted") {
    arr.sort((a, b) => a.discounted_price - b.discounted_price);
    const tail = Math.max(1, Math.floor(arr.length * 0.05));
    for (let i = arr.length - tail; i < arr.length; i++) {
      const j = Math.floor(rand() * arr.length);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  if (scenario === "reversed") {
    return arr.sort((a, b) => b.discounted_price - a.discounted_price);
  }

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function insertionSort(items) {
  const arr = items.slice();
  let comparisons = 0;

  for (let i = 1; i < arr.length; i++) {
    const current = arr[i];
    const key = current.discounted_price;
    let j = i - 1;

    while (j >= 0) {
      comparisons++;
      if (arr[j].discounted_price > key) {
        arr[j + 1] = arr[j];
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = current;
  }

  return { sorted: arr, comparisons };
}

function mergeSort(items) {
  let comparisons = 0;

  function merge(left, right) {
    const out = [];
    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {
      comparisons++;
      if (left[i].discounted_price <= right[j].discounted_price) {
        out.push(left[i++]);
      } else {
        out.push(right[j++]);
      }
    }
    while (i < left.length) out.push(left[i++]);
    while (j < right.length) out.push(right[j++]);
    return out;
  }

  function sort(arr) {
    if (arr.length <= 1) return arr.slice();
    const mid = Math.floor(arr.length / 2);
    return merge(sort(arr.slice(0, mid)), sort(arr.slice(mid)));
  }

  return { sorted: sort(items), comparisons };
}

document.addEventListener("DOMContentLoaded", () => {
  let sortedData = [];
  let page = 1;
  const pageSize = 4;

  const algoSelect = document.getElementById("algo-select");
  const sizeSelect = document.getElementById("size-select");
  const scenarioSelect = document.getElementById("scenario-select");
  const btnRun = document.getElementById("btn-run");
  const metricAlgo = document.getElementById("metric-algo");
  const metricTime = document.getElementById("metric-time");
  const metricComparisons = document.getElementById("metric-comparisons");
  const tbody = document.getElementById("results-tbody");
  const paginationInfo = document.getElementById("pagination-info");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");

  function renderPage() {
    const total = sortedData.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (page > totalPages) page = totalPages;

    const start = (page - 1) * pageSize;
    const end = Math.min(start + pageSize, total);
    const rows = sortedData.slice(start, end);

    tbody.innerHTML = rows.map((item, idx) => `
      <tr class="transition hover:bg-white/[0.03]">
        <td class="w-14 px-4 py-3.5 text-slate-500">${start + idx + 1}</td>
        <td class="px-4 py-3.5 font-semibold text-slate-100">${item.product_name}</td>
        <td class="px-4 py-3.5 text-slate-400">${item.category}</td>
        <td class="px-4 py-3.5 text-right font-mono font-semibold text-slate-100">${item.discounted_price.toLocaleString("id-ID")}</td>
      </tr>
    `).join("");

    paginationInfo.textContent = `Halaman ${page} dari ${totalPages} · Menampilkan ${start + 1}–${end} dari ${total} data`;
    btnPrev.disabled = page <= 1;
    btnNext.disabled = page >= totalPages;
  }

  function runSort() {
    if (!algoSelect || !sizeSelect || !scenarioSelect) return;

    const algoVal = algoSelect.value;
    const isMerge = algoVal.includes("merge") || algoVal.toLowerCase().includes("merg");
    const n = Number(sizeSelect.value) || 100;
    const scenario = scenarioSelect.value;

    const data = buildDataset(n, scenario);
    const fn = isMerge ? mergeSort : insertionSort;

    const t0 = performance.now();
    const result = fn(data);
    const t1 = performance.now();

    const elapsed = Math.max(0.01, t1 - t0).toFixed(2).replace(".", ",");

    if (metricAlgo) metricAlgo.textContent = isMerge ? "Merge Sort" : "Insertion Sort";
    if (metricTime) metricTime.textContent = `${elapsed} ms`;
    if (metricComparisons) metricComparisons.textContent = result.comparisons.toLocaleString("id-ID");

    sortedData = result.sorted;
    page = 1;
    renderPage();
  }

  btnRun?.addEventListener("click", runSort);
  btnPrev?.addEventListener("click", () => {
    if (page > 1) {
      page--;
      renderPage();
    }
  });
  btnNext?.addEventListener("click", () => {
    const totalPages = Math.ceil(sortedData.length / pageSize);
    if (page < totalPages) {
      page++;
      renderPage();
    }
  });

  runSort();
});