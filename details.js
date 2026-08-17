const API_KEY = TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const detailsContainer = document.getElementById("detailsContainer");

const fetchLocalFavorites = () => {
    const savedData = localStorage.getItem("favoriteMovies");
    return savedData ? JSON.parse(savedData) : [];
};

const saveLocalFavorites = (favArray) => {
    localStorage.setItem("favoriteMovies", JSON.stringify(favArray));
};

const fetchMovieDetail = async () => {
    try {
        const params = new URLSearchParams(window.location.search);
        const movieId = params.get("id");

        if (!movieId) {
            window.location.href = "index.html";
            return;
        }
        fetchGenres(); 

        const response = await fetch(
            `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=tr-TR&append_to_response=videos`
        );
        const movieDetailData = await response.json();

        displayMovieDetails(movieDetailData);
        setupDetailFavoriteButton(movieDetailData);

        const cast = await getMovieCast(movieId);
        if (cast && cast.length > 0) {
            displayMovieCast(cast);
        }

        const similarMovies = await getSimilarMovies(movieId);
        if (similarMovies && similarMovies.length > 0) {
            displaySimilarMovies(similarMovies);
        }

    } catch (error) {
        console.error("Film detayları alınırken bir hata oluştu:", error);
    }
};

const fetchGenres = async () => {
    const genresMenu = document.getElementById("genres-menu");
    if (!genresMenu) return;

    try {
        const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=tr-TR`);
        const data = await response.json();
        
        if (data.genres) {
            genresMenu.innerHTML = data.genres.map(genre => 
                `<li><a class="dropdown-item" href="index.html?genre=${genre.id}">${genre.name}</a></li>`
            ).join("");
        }
    } catch (err) {
        console.error("Türler çekilemedi:", err);
    }
};

const displayMovieDetails = (movie) => {
    if (!detailsContainer) return;

    detailsContainer.innerHTML = "";

    const formattedBudget = (movie.budget && movie.budget > 0)
        ? `$${movie.budget.toLocaleString("en-US")}`
        : "Bilinmiyor";

    const formattedRevenue = (movie.revenue && movie.revenue > 0)
        ? `$${movie.revenue.toLocaleString("en-US")}`
        : "Bilinmiyor";

    const genresHTML = movie.genres
        ? movie.genres.map(g => `<span class="badge bg-secondary opacity-75 me-1 p-2 border-0">${g.name}</span>`).join("")
        : "";

    const imageUrl = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://via.placeholder.com/500x750/1e293b/f8fafc?text=Afi%C5%9F+Yok";

    const trailer = movie.videos?.results?.find(
        (video) => video.type === "Trailer" && video.site === "YouTube"
    );

    const trailerButton = trailer
        ? `<a href="https://www.youtube.com/watch?v=${trailer.key}" target="_blank" class="btn btn-danger mt-2 me-2 fw-semibold shadow-none border-0">🎬 Fragman İzle</a>`
        : `<p class="text-muted mt-2 d-inline-block me-2">Fragman bulunamadı.</p>`;

    detailsContainer.innerHTML = `
        <!-- Sol Kolon: Büyütülmüş Film Afişi -->
        <div class="col-12 col-md-5 col-lg-4 mb-4">
            <div class="position-relative d-inline-block w-100 shadow-lg rounded overflow-hidden">
                <img src="${imageUrl}" 
                     onerror="this.onerror=null; this.src='https://via.placeholder.com/500x750/1e293b/f8fafc?text=Afi%C5%9F+Yok';" 
                     class="img-fluid rounded w-100" 
                     alt="${movie.title}" 
                     style="object-fit: cover; min-height: 420px;">
                
                <!-- Afiş Üstü Kalp Butonu -->
                <button id="detail-fav-btn" class="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center border-0 shadow" style="width: 48px; height: 48px; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(6px); z-index: 10;">
                    <i id="detail-fav-icon" class="fa-regular fa-heart text-danger fs-4"></i>
                </button>
            </div>
        </div>

        <!-- Sağ Kolon: Bilgiler -->
        <div class="col-12 col-md-7 col-lg-8">
            <h1 class="fw-bold mb-2 display-6">${movie.title}</h1>
            ${movie.tagline ? `<p class="text-muted fst-italic mb-3">"${movie.tagline}"</p>` : ""}
            
            <div class="mb-3">
                ${genresHTML}
            </div>

            <p class="lead mt-3 fs-6 opacity-90">${movie.overview ? movie.overview : "Bu film için henüz özet eklenmemiş."}</p>
            
            <ul class="list-unstyled d-flex flex-column gap-2 mt-4">
                <li>🗓️ <strong>Vizyon Tarihi:</strong> ${movie.release_date || "Bilinmiyor"}</li>
                <li>⭐ <strong>Puan:</strong> ${movie.vote_average ? movie.vote_average.toFixed(1) : "-"} / 10</li>
                <li>⏱️ <strong>Süre:</strong> ${movie.runtime ? movie.runtime + ' dk' : 'Süre bilgisi yok'}</li>
                <li>💵 <strong>Bütçe:</strong> ${formattedBudget} | 📈 <strong>Hasılat:</strong> ${formattedRevenue}</li>
            </ul>
            
            <div class="mt-4">
                ${trailerButton}
            </div>
        </div>
    `;
};

const setupDetailFavoriteButton = (movie) => {
    const favBtn = document.getElementById("detail-fav-btn");
    const favIcon = document.getElementById("detail-fav-icon");

    if (!favBtn || !favIcon) return;

    const checkIfFav = () => {
        const favs = fetchLocalFavorites();
        return favs.some((fav) => Number(fav.id) === Number(movie.id));
    };

    const renderIcon = (isFav) => {
        if (isFav) {
            favIcon.className = "fa-solid fa-heart text-danger fs-4";
        } else {
            favIcon.className = "fa-regular fa-heart text-danger fs-4";
        }
    };

    renderIcon(checkIfFav());

    favBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        let favs = fetchLocalFavorites();
        const isCurrentlyFav = favs.some((fav) => Number(fav.id) === Number(movie.id));

        if (isCurrentlyFav) {
            favs = favs.filter((fav) => Number(fav.id) !== Number(movie.id));
            renderIcon(false);
        } else {
            const movieData = {
                id: movie.id,
                title: movie.title,
                poster_path: movie.poster_path,
                vote_average: movie.vote_average,
                release_date: movie.release_date
            };
            favs.push(movieData);
            renderIcon(true);
        }

        saveLocalFavorites(favs);
    };
};
const getMovieCast = async (movieId) => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=tr-TR`);
        const data = await response.json();
        return data.cast ? data.cast.slice(0, 6) : [];
    } catch (error) {
        console.error("Karakter bulunamadı:", error);
    }
};

const displayMovieCast = (cast) => {
    if (!detailsContainer) return;

    const castCards = cast.map((actor) => {
        const hasImage = actor.profile_path && actor.profile_path.trim() !== "";
        const actorImage = hasImage
            ? `https://image.tmdb.org/t/p/w300${actor.profile_path}`
            : null;

        const imageHTML = actorImage 
            ? `<img src="${actorImage}" class="card-img-top" alt="${actor.name}" style="aspect-ratio: 2/3; object-fit: cover; object-position: top;">`
            : `<div class="d-flex align-items-center justify-content-center bg-secondary bg-opacity-25 text-muted" style="aspect-ratio: 2/3;"><i class="fa-solid fa-user-slash fs-2 opacity-50"></i></div>`;

        return `
            <div class="col-6 col-sm-4 col-md-3 col-lg-2">
                <a href="actor-detail.html?id=${actor.id}" class="text-decoration-none text-light">
                    <div class="card h-100 text-center border-0 bg-secondary bg-opacity-10 shadow-sm overflow-hidden">
                        ${imageHTML}
                        <div class="card-body p-2">
                            <h6 class="card-title mb-1 fw-bold text-truncate" style="font-size: 0.9rem;">${actor.name}</h6>
                            <small class="text-muted d-block text-truncate" style="font-size: 0.8rem;">${actor.character}</small>
                        </div>
                    </div>
                </a>
            </div>
        `;
    }).join("");

    detailsContainer.insertAdjacentHTML('beforeend', `
        <div class="col-12 mt-5">
            <h3 class="fw-bold mb-3">Oyuncu Kadrosu</h3>
            <div class="row g-3">${castCards}</div>
        </div>
    `);
};

const getSimilarMovies = async (movieId) => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}&language=tr-TR`);
        const data = await response.json();
        return data.results ? data.results.slice(0, 6) : [];
    } catch (error) {
        console.error("Benzer filmler alınırken hata:", error);
    }
};

const displaySimilarMovies = (movies) => {
    const similarMoviesContainer = document.getElementById("similarMoviesContainer");
    if (!similarMoviesContainer) return;

    const movieCards = movies.map((movie) => {
        const movieImage = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://via.placeholder.com/500x750/1e293b/f8fafc?text=Afi%C5%9F+Yok";

        return `
            <div class="col-6 col-sm-4 col-md-3 col-lg-2">
                <a href="details.html?id=${movie.id}" class="text-decoration-none text-light">
                    <div class="card h-100 border-0 bg-secondary bg-opacity-10 shadow-sm overflow-hidden">
                        <img src="${movieImage}" 
                             onerror="this.onerror=null; this.src='https://via.placeholder.com/500x750/1e293b/f8fafc?text=Afi%C5%9F+Yok';" 
                             class="card-img-top" 
                             alt="${movie.title}" 
                             style="aspect-ratio: 2/3; object-fit: cover;">
                        <div class="card-body p-2 text-center">
                            <h6 class="card-title text-truncate fw-bold mb-1" style="font-size: 0.9rem;">${movie.title}</h6>
                            <small class="text-warning fw-bold">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "-"}</small>
                        </div>
                    </div>
                </a>
            </div>
        `;
    }).join("");

    similarMoviesContainer.innerHTML = movieCards;
};

window.onload = () => {
    fetchMovieDetail();
};

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        window.location.reload();
    }
});