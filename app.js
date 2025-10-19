const cardGrid = document.getElementById("cardGrid");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const chunkSizeSelect = document.getElementById("chunkSizeSelect");
const loadMoreBtn = document.getElementById("loadMoreBtn");

let allCards = [];
let filteredCards = [];
let currentIndex = 0;
let chunkSize = parseInt(chunkSizeSelect.value);

async function fetchCards() {
  try {
    const response = await fetch(
      "https://db.ygoprodeck.com/api/v7/cardinfo.php"
    );
    const data = await response.json();
    allCards = data.data;

    populateTypeFilter(allCards);

    applyFilters(); // Initial Render
  } catch (error) {
    console.error("Error fetching cards:", error);
    cardGrid.innerHTML = "<p>Failed to load cards. Try again later.</p>";
  }
}

/* Get all Types of Card */
function getAllCardTypes(cards) {
  const types = new Set(cards.map((card) => card.type));
  return Array.from(types).sort();
}

/* Populate Select Dinamically */
function populateTypeFilter(cards) {
  const types = getAllCardTypes(cards);

  filterSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "All Types";
  filterSelect.appendChild(defaultOption);

  types.forEach((type) => {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = type;
    filterSelect.appendChild(option);
  });
}

/* Render Chunk */
function renderCardsChunk() {
  const slice = filteredCards.slice(currentIndex, currentIndex + chunkSize);
  slice.forEach((card) => {
    const imageUrl =
      card.card_images[0]?.image_url ||
      "https://via.placeholder.com/180x250?text=No+Image";
    const cardEl = document.createElement("div");
    cardEl.classList.add("card");
    cardEl.innerHTML = `
        <img src="${imageUrl}" alt="${card.name}" loading='lazy'>
        <h3>${card.name}</h3>
        <p>${card.type}</p>
    `;
    cardGrid.appendChild(cardEl);
  });
  currentIndex += chunkSize;

  /* Hide Load More button if reach end*/
  loadMoreBtn.style.display =
    currentIndex >= filteredCards.length ? "none" : "inline-block";
}

/* Search & Filter */
function applyFilters() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const typeFilter = filterSelect.value;

  filteredCards = allCards.filter((card) => {
    const matchesSearch = card.name.toLowerCase().includes(searchTerm);
    const matchesType = typeFilter === "" || card.type === typeFilter;
    return matchesSearch && matchesType;
  });

  currentIndex = 0;
  cardGrid.innerHTML = "";
  renderCardsChunk();
}

searchInput.addEventListener("input", applyFilters);
filterSelect.addEventListener("change", applyFilters);

chunkSizeSelect.addEventListener("change", () => {
  chunkSize = parseInt(chunkSizeSelect.value);

  // Reset index and re-render first chunk with new chunkSize
  currentIndex = 0;
  cardGrid.innerHTML = "";
  renderCardsChunk();
});

loadMoreBtn.addEventListener("click", renderCardsChunk);
fetchCards();
