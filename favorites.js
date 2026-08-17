const displayFavorites = () => {
    const favoritesContainer = document.getElementById("favoritesContainer");
    if (!favoritesContainer) return;

  
    const savedFavorites = localStorage.getItem("favoriteMovies");
    const favorites = savedFavorites ? JSON.parse(savedFavorites) : [];

    if (favorites.length === 0) {
        favoritesContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fa-regular fa-heart fs-1 text-muted mb-3 d-block"></i>
                <p class="text-muted fs-5">Henüz favorilere film eklemediniz.</p>
                <a href="index.html" class="btn btn-outline-warning">Filmleri Keşfet</a>
            </div>
        `;
        return;
    }

    favoritesContainer.innerHTML = favorites.map(movie => {
        const movieImage = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://via.placeholder.com/500x750?text=Afiş+Yok";

        return `
            <div class="col-6 col-sm-4 col-md-3 col-lg-2">
                <div class="card h-100 border-0 bg-secondary bg-opacity-10 shadow-sm overflow-hidden position-relative">
                    <a href="details.html?id=${movie.id}">
                        <img src="${movieImage}" class="card-img-top" alt="${movie.title}" style="aspect-ratio: 2/3; object-fit: cover;">
                    </a>
                    <div class="card-body p-2 text-center">
                        <h6 class="card-title text-truncate fw-bold mb-1" style="font-size: 0.9rem;">${movie.title}</h6>
                        <button onclick="removeFavorite(${movie.id})" class="btn btn-sm btn-outline-danger mt-2 w-100">
                            <i class="fa-solid fa-trash me-1"></i> Kaldır
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
};


const removeFavorite = (movieId) => {
    const savedFavorites = localStorage.getItem("favoriteMovies");
    let favorites = savedFavorites ? JSON.parse(savedFavorites) : [];

   
    favorites = favorites.filter(movie => movie.id !== movieId);


    localStorage.setItem("favoriteMovies", JSON.stringify(favorites));
    displayFavorites(); 
};

window.onload = displayFavorites;