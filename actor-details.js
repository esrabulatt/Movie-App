const actorContainer = document.getElementById("actorContainer");
const actorMoviesContainer = document.getElementById("actorMoviesContainer");
const API_KEY = TMDB_API_KEY;

const fetchActorDetails = async () => {
    try {
        const params = new URLSearchParams(window.location.search);
        const actorId = params.get("id");

        if(!actorId) {
            window.location.href = "index.html";
            return;
        }

        const actorResponse = await fetch(`https://api.themoviedb.org/3/person/${actorId}?api_key=${API_KEY}&language=tr-TR`);
        const actorData = await actorResponse.json();

            const moviesResponse = await fetch(`https://api.themoviedb.org/3/person/${actorId}/movie_credits?api_key=${API_KEY}&language=tr-TR`);
        const  moviesData = await moviesResponse.json();

        displayActorInfo(actorData);
        displayActorMovies(moviesData.cast);

    } catch (error) {
        console.error("Oyuncu detayları çekilirken hata oluştu", error);
    }
};

const displayActorInfo = (actor) => {
    const profileImage = actor.profile_path
    ? `https://image.tmdb.org/t/p/w500${actor.profile_path}`
        : "https://via.placeholder.com/500x750?text=Foto+Yok";

        actorContainer.innerHTML = `
        <div class="col-md-4 mb-3">
            <img src="${profileImage}" class="img-fluid rounded shadow" alt="${actor.name}">
        </div>
        <div class="col-md-8">
            <h2 class="fw-bold mb-3">${actor.name}</h2>
            <p class="text-muted">🎂 <strong>Doğum Tarihi:</strong> ${actor.birthday || "Bilinmiyor"}</p>
            <p class="text-muted">📍 <strong>Doğum Yeri:</strong> ${actor.place_of_birth || "Bilinmiyor"}</p>
            <hr>
            <h5 class="fw-bold">Biyografi</h5>
            <p class="lead" style="font-size: 1rem; line-height: 1.6;">
                ${actor.biography ? actor.biography : "Bu oyuncu için henüz Türkçe biyografi eklenmemiş."}
            </p>
        </div>
        `;    
};
const displayActorMovies = (movies) => {
    if (!movies || movies.length === 0) {
        actorMoviesContainer.innerHTML = `<p class="text-muted">Film kaydı bulunamadı.</p>`;
        return;
    }

    const topMovies = movies
        .filter(m => m.poster_path) 
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 12);
        const movieCards = topMovies.map((movie) => {
            return `
                <div class="col-6 col-md-2 mb-3">
                    <a href="details.html?id=${movie.id}" class="text-decoration-none text-dark">
                        <div class="card h-100 shadow-sm border-0">
                            <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" class="card-img-top rounded" alt="${movie.title}">
                            <div class="card-body p-2 text-center">
                                <h6 class="card-title text-truncate fw-bold mb-1" style="font-size: 0.85rem;">${movie.title}</h6>
                                <small class="text-muted d-block text-truncate" style="font-size: 0.75rem;">🎭 ${movie.character || "Karakter Belirtilmedi"}</small>
                                <small class="text-warning fw-bold">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "-"}</small>
                            </div>
                        </div>
                    </a>
                </div>
            `;
        }).join("");

        actorMoviesContainer.innerHTML = movieCards;
    };
    window.onload = () => {
        fetchActorDetails() ;
       };


