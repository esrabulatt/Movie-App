const API_KEY = TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const POPULAR_URL = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=tr-TR`;
const SEARCH_URL = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=tr-TR&query=`;
const GENRES_URL = `${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=tr-TR`;
const DISCOVER_URL = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=tr-TR&with_genres=`;

const moviesContainer = document.getElementById("moviesContainer");
const navbarSearchInput = document.getElementById("search-input");
const heroSearchInput = document.getElementById("hero-search-input");
const heroBanner = document.getElementById("heroBanner");
const genresMenu = document.getElementById("genres-menu");
const favoritesBtn = document.getElementById("favorites-btn");
const homeLink = document.getElementById("home-link");
const navHome = document.getElementById("nav-home");
const sortSelect = document.getElementById("sortSelect");
const categoryTitle = document.getElementById("category-title");
const genreDropdownBtn = document.getElementById("dropdownMenuButton");


let currentMovies = [];

const fetchLocalFavorites = () => {
    const savedData = localStorage.getItem("favoriteMovies");
    return savedData ? JSON.parse(savedData) : [];
};

const saveLocalFavorites = (favArray) => {
    localStorage.setItem("favoriteMovies", JSON.stringify(favArray));
};

const toggleFavorite = (movie) => {
    const currentFavs = fetchLocalFavorites();
    const isExist = currentFavs.some((fav) => fav.id === movie.id);

    const updatedFavs = isExist
        ? currentFavs.filter((fav) => fav.id !== movie.id)
        : [...currentFavs, movie];

    saveLocalFavorites(updatedFavs);
    return !isExist;
};

const fetchGenres = async () => {
    try {
        const response = await fetch(GENRES_URL);
        const data = await response.json();
        renderGenresMenu(data.genres);
    } catch (error) {
        console.error("Türler çekilirken hata oluştu:", error);
    }
};

const renderGenresMenu = (genres) => {
    if (!genresMenu) return;
    
    const genreItems = genres.map((genre) => `
        <li>
            <a class="dropdown-item genre-item" href="#" data-id="${genre.id}">
                ${genre.name}
            </a>
        </li>
    `).join("");

    genresMenu.innerHTML = genreItems;
    attachGenreEvents();
};

const fetchMoviesByGenre = async (genreId) => {
    try {
        const response = await fetch(`${DISCOVER_URL}${genreId}`);
        const data = await response.json();
        currentMovies = data.results || [];
        renderSortedMovies();
    } catch (error) {
        console.error("Türe göre filmler getirilemedi:", error);
    }
};

const attachGenreEvents = () => {
    const genreLinks = document.querySelectorAll(".genre-item");
    genreLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const genreId = link.getAttribute("data-id");
            const genreName = link.textContent.trim();
            
           
            fetchMoviesByGenre(genreId);

          
            if (categoryTitle) {
                categoryTitle.textContent = genreName;
            }

            
            if (genreDropdownBtn) {
                genreDropdownBtn.textContent = genreName;
            }

           
            genreLinks.forEach(item => item.classList.remove("active"));
            link.classList.add("active");
        });
    });
};

const fetchPopularMovies = async () => {
    try {
        const response = await fetch(POPULAR_URL);
        const data = await response.json();
        currentMovies = data.results || [];

        if (categoryTitle) {
            categoryTitle.textContent = "Popüler Filmler";
        }
        if (genreDropdownBtn) {
            genreDropdownBtn.textContent = "Türler";
        }


        if (currentMovies.length > 0 && heroBanner) {
            const randomMovie = currentMovies[Math.floor(Math.random() * Math.min(5, currentMovies.length))];
            if (randomMovie.backdrop_path) {
                const backdropUrl = `https://image.tmdb.org/t/p/original${randomMovie.backdrop_path}`;
                heroBanner.style.backgroundImage = `linear-gradient(rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.95)), url('${backdropUrl}')`;
            }
        }

        renderSortedMovies();
    } catch (error) {
        console.error("Popüler filmler getirilemedi:", error);
    }
};

const searchMovies = async (query) => {
    try {
        const response = await fetch(`${SEARCH_URL}${encodeURIComponent(query)}`);
        const data = await response.json();

        if (categoryTitle) {
            categoryTitle.textContent = `"${query}" için arama sonuçları`;
        }
        if (genreDropdownBtn) {
            genreDropdownBtn.textContent = "Türler";
        }

        if (!moviesContainer) return;

        if (data.results && data.results.length > 0) {
            currentMovies = data.results;
            renderSortedMovies();
        } else {
            currentMovies = [];
            moviesContainer.innerHTML = `
                <div class="col-12 text-center py-5">
                    <p class="fs-4 text-muted">Aramanızla eşleşen bir film bulunamadı 🔍</p>
                </div>
            `;
        }
    } catch (error) {
        console.error("Arama yapılırken hata oluştu:", error);
    }
};


const renderSortedMovies = () => {
    if (!currentMovies || currentMovies.length === 0) return;

    let sortedList = [...currentMovies];
    const selectedSort = sortSelect ? sortSelect.value : "default";

    if (selectedSort === "rating-desc") {
        sortedList.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (selectedSort === "date-desc") {
        sortedList.sort((a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0));
    } else if (selectedSort === "date-asc") {
        sortedList.sort((a, b) => new Date(a.release_date || 0) - new Date(b.release_date || 0));
    }

    displayMovies(sortedList);
};


const displayFavoriteMovies = () => {
    const favorites = fetchLocalFavorites();

    if (categoryTitle) {
        categoryTitle.textContent = "Favori Filmlerim";
    }
    if (genreDropdownBtn) {
        genreDropdownBtn.textContent = "Türler";
    }

    if (!moviesContainer) return;

    if (favorites.length === 0) {
        moviesContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fa-regular fa-heart display-1 text-muted mb-3"></i>
                <h4 class="text-muted">Henüz favori film eklemediniz.</h4>
                <p class="text-secondary">Beğendiğiniz filmlerin üzerindeki kalbe basarak buraya ekleyebilirsiniz.</p>
            </div>
        `;
        return;
    }

    currentMovies = favorites;
    displayMovies(favorites);
};

const displayMovies = (movies) => {
    if (!moviesContainer) return;

    const currentFavs = fetchLocalFavorites();

    const movieCards = movies.map((movie) => {
        const posterImage = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://via.placeholder.com/500x750?text=Afi%C5%9F+Yok";

        const isFav = currentFavs.some((fav) => Number(fav.id) === Number(movie.id));
        const heartClass = isFav ? "fa-solid text-danger" : "fa-regular text-muted";

        return `
            <div class="col">
                <div class="card h-100 shadow-sm border-0 position-relative bg-secondary bg-opacity-10 text-light">
                    <button 
                        class="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle shadow-sm favorite-btn"
                        data-id="${movie.id}"
                        style="z-index: 10;"
                    >
                        <i class="${heartClass} fa-heart fs-5"></i>
                    </button>

                    <a href="details.html?id=${movie.id}" class="text-decoration-none text-light h-100 d-flex flex-column">
                        <img src="${posterImage}" class="card-img-top rounded-top" alt="${movie.title}" style="aspect-ratio: 2/3; object-fit: cover;">
                        <div class="card-body p-2 text-center d-flex flex-column justify-content-between">
                            <h6 class="card-title text-truncate fw-bold mb-1" style="font-size: 0.9rem;">${movie.title}</h6>
                            <small class="text-warning fw-bold">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "-"}</small>
                        </div>
                    </a>
                </div>
            </div>
        `;
    }).join("");

    moviesContainer.innerHTML = movieCards;
    attachFavoriteEvents(movies);
};

const attachFavoriteEvents = (movies) => {
    const favButtons = document.querySelectorAll(".favorite-btn");

    favButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            const movieId = Number(btn.getAttribute("data-id"));
            const targetMovie = movies.find((m) => Number(m.id) === movieId);

            if (targetMovie) {
                toggleFavorite(targetMovie);

                const icon = btn.querySelector("i");
                icon.classList.toggle("fa-solid");
                icon.classList.toggle("fa-regular");
                icon.classList.toggle("text-danger");
                icon.classList.toggle("text-muted");
            }
        });
    });
};

const createDebouncer = (callback, delay = 300) => {
    let timerId = null;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delay);
    };
};

const handleLiveSearch = createDebouncer((e) => {
    const searchTerm = e.target.value.trim();

    if (navbarSearchInput) navbarSearchInput.value = searchTerm;
    if (heroSearchInput) heroSearchInput.value = searchTerm;

    if (searchTerm.length >= 2) {
        searchMovies(searchTerm);
    } else if (searchTerm.length === 0) {
        fetchPopularMovies();
    }
}, 300);

const searchForm = document.getElementById("search-form");
const heroSearchForm = document.getElementById("hero-search-form");

if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = navbarSearchInput.value.trim();
        if (query) searchMovies(query);
    });
}

if (heroSearchForm) {
    heroSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = heroSearchInput.value.trim();
        if (query) searchMovies(query);
    });
}

if (navbarSearchInput) navbarSearchInput.addEventListener("input", handleLiveSearch);
if (heroSearchInput) heroSearchInput.addEventListener("input", handleLiveSearch);

if (sortSelect) sortSelect.addEventListener("change", renderSortedMovies);
if (favoritesBtn) favoritesBtn.addEventListener("click", displayFavoriteMovies);

if (homeLink) {
    homeLink.addEventListener("click", (e) => {
        e.preventDefault();
        fetchPopularMovies();
    });
}

if (navHome) {
    navHome.addEventListener("click", (e) => {
        e.preventDefault();
        fetchPopularMovies();
    });
}

if (typeof auth !== "undefined") {
    auth.onAuthStateChanged((user) => {
        const authLink = document.getElementById("auth-link");
        const authText = document.getElementById("auth-text");
        const authIcon = document.getElementById("auth-icon");

        if (user && authLink && authText && authIcon) {
            authText.textContent = "Çıkış Yap";
            authIcon.className = "fa-solid fa-right-from-bracket";
            authLink.href = "#";
            authLink.className = "btn btn-outline-danger btn-sm";
            
            authLink.onclick = (e) => {
                e.preventDefault();
                auth.signOut().then(() => {
                    window.location.reload();
                });
            };
        }
    });
}
        
window.onload = () => {
    fetchPopularMovies();
    fetchGenres();
};