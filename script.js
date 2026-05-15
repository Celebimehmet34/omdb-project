const API_KEY = '44ddff85';
const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const movieGrid = document.getElementById('movie-grid');
const filterSection = document.getElementById('filter-section');
const sortSelect = document.getElementById('sort-select');
const yearFilter = document.getElementById('year-filter');

let currentMovies = [];

document.addEventListener('DOMContentLoaded', () => {
    const lastMovies = localStorage.getItem('lastMovies');
    const lastSearch = localStorage.getItem('lastSearch');
    
    if (lastMovies && lastSearch) {
        input.value = lastSearch;
        currentMovies = JSON.parse(lastMovies);
        applySortAndDisplay();
    } else {
        fetchMovies('star wars');
    }
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    
    fetchMovies(query);
});

sortSelect.addEventListener('change', () => {
    applySortAndDisplay();
});

yearFilter.addEventListener('input', () => {
    applySortAndDisplay();
});

async function fetchMovies(query) {
    hideAll();
    loading.classList.remove('hidden');
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`);
        const data = await response.json();
        
        loading.classList.add('hidden');
        
        if (data.Response === 'False') {
            showError(data.Error);
        } else {
            currentMovies = data.Search;
            localStorage.setItem('lastMovies', JSON.stringify(currentMovies));
            localStorage.setItem('lastSearch', query);
            applySortAndDisplay();
        }
    } catch (error) {
        loading.classList.add('hidden');
        showError('An error occurred while fetching data. Please try again later.');
    }
}

function applySortAndDisplay() {
    let filteredMovies = [...currentMovies];
    
    const yearValue = yearFilter.value.trim();
    if (yearValue) {
        filteredMovies = filteredMovies.filter(movie => movie.Year.includes(yearValue));
    }
    
    const sortValue = sortSelect.value;
    
    filteredMovies.sort((a, b) => {
        if (sortValue === 'year-desc') {
            return parseInt(b.Year) - parseInt(a.Year);
        } else if (sortValue === 'year-asc') {
            return parseInt(a.Year) - parseInt(b.Year);
        } else if (sortValue === 'name-asc') {
            return a.Title.localeCompare(b.Title);
        } else if (sortValue === 'name-desc') {
            return b.Title.localeCompare(a.Title);
        }
        return 0;
    });
    
    displayMovies(filteredMovies);
}

function displayMovies(movies) {
    movieGrid.innerHTML = '';
    
    if (movies.length === 0) {
        movieGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #94a3b8; padding: 2rem;">No movies match your filter criteria.</div>';
    } else {
        movies.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            
            const posterSrc = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
            
            card.innerHTML = `
                <img src="${posterSrc}" alt="${movie.Title}">
                <div class="movie-card-info">
                    <div class="movie-card-title">${movie.Title}</div>
                    <div class="movie-card-year">${movie.Year}</div>
                </div>
            `;
            
            movieGrid.appendChild(card);
        });
    }
    
    filterSection.classList.remove('hidden');
    movieGrid.classList.remove('hidden');
}

function showError(message) {
    hideAll();
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideAll() {
    loading.classList.add('hidden');
    errorMessage.classList.add('hidden');
    movieGrid.classList.add('hidden');
    filterSection.classList.add('hidden');
}
