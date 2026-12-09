
import { useEffect, useState } from "react";
import { Search, Clapperboard, Heart, LoaderCircle } from "lucide-react";

import Navbar from "./components/Navbar";
import MovieCard from "./components/MovieCard";
import MovieDetails from "./components/MovieDetails";
import { movieAPI } from "./services/api";

export default function App() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState([]);

  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchMode, setSearchMode] = useState(false);
  const [favoritesMode, setFavoritesMode] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cinescope-favorites") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    loadHome();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "cinescope-favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  async function loadHome() {
    setLoading(true);
    setError("");
    setSearchMode(false);
    setFavoritesMode(false);
    setSelectedGenre(null);
    setQuery("");

    try {
      const [trendData, popularData, ratedData, genreData] =
        await Promise.all([
          movieAPI.trending(),
          movieAPI.popular(),
          movieAPI.topRated(),
          movieAPI.genres()
        ]);

      setTrending(trendData.results);
      setPopular(popularData.results);
      setTopRated(ratedData.results);
      setGenres(genreData.results);
      setMovies([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function searchMovies(event) {
    event?.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setSearchMode(true);
    setFavoritesMode(false);
    setSelectedGenre(null);

    try {
      const data = await movieAPI.search(query.trim());
      setMovies(data.results);
    } catch (err) {
      setError(err.message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  async function filterGenre(genreId) {
    setLoading(true);
    setError("");
    setSearchMode(true);
    setFavoritesMode(false);
    setSelectedGenre(genreId);

    try {
      const data = await movieAPI.discover(genreId);
      setMovies(data.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function openMovie(movie) {
    try {
      const details = await movieAPI.details(movie.id);
      setSelectedMovie(details);
    } catch (err) {
      setError(err.message);
    }
  }

  function toggleFavorite(movie) {
    setFavorites((previous) => {
      const exists = previous.some((item) => item.id === movie.id);

      return exists
        ? previous.filter((item) => item.id !== movie.id)
        : [...previous, movie];
    });
  }

  function showFavorites() {
    setSearchMode(true);
    setFavoritesMode(true);
    setSelectedGenre(null);
    setQuery("");
    setError("");
  }

  async function navigateToSection(sectionId) {
    if (searchMode) {
      await loadHome();
    }

    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 0);
  }

  useEffect(() => {
    window.addEventListener("open-favorites", showFavorites);

    return () => {
      window.removeEventListener("open-favorites", showFavorites);
    };
  }, [favorites]);

  function renderMovies(items) {
    return (
      <div className="movie-grid">
        {items.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onClick={() => openMovie(movie)}
            isFavorite={favorites.some((item) => item.id === movie.id)}
            onFavorite={() => toggleFavorite(movie)}
          />
        ))}
      </div>
    );
  }

  function renderSection(title, items, id) {
    return (
      <section className="movie-section" id={id}>
        <div className="section-heading">
          <h2>{title}</h2>
          <span>{items.length} movies</span>
        </div>

        {renderMovies(items)}
      </section>
    );
  }

  return (
    <div className="app">
      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={searchMovies}
        onNavigate={navigateToSection}
      />

      <main>
        {!searchMode && (
          <section className="hero" id="home">
            <div className="hero-content">
              <span className="eyebrow">
                <Clapperboard size={16} />
                YOUR MOVIE DISCOVERY HUB
              </span>

              <h1>
                Discover your next
                <span> favourite movie.</span>
              </h1>

              <p>
                Explore thousands of movies, discover new stories
                and find something worth watching tonight.
              </p>

              <form className="hero-search" onSubmit={searchMovies}>
                <Search size={21} />

                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search for a movie..."
                  aria-label="Search movies"
                />

                <button type="submit">Search</button>
              </form>
            </div>
          </section>
        )}

        <div className="page-content">
          {!searchMode && (
            <section className="genre-section">
              <div className="section-heading">
                <h2>Explore Genres</h2>
              </div>

              <div className="genre-list">
                {genres.map((genre) => (
                  <button
                    key={genre.id}
                    className="genre-button"
                    onClick={() => filterGenre(genre.id)}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {searchMode && (
            <div className="section-heading results-heading">
              <div>
                <span className="eyebrow">DISCOVER</span>
                <h2>
                  {selectedGenre
                    ? genres.find((g) => g.id === selectedGenre)?.name
                    : favoritesMode
                      ? "Your Favorites"
                      : query || "Search Results"}
                </h2>
              </div>

              <button className="back-button" onClick={loadHome}>
                Back to Home
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading">
              <LoaderCircle className="spinner" size={32} />
              <p>Discovering movies...</p>
            </div>
          ) : error ? (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={loadHome}>Try again</button>
            </div>
          ) : searchMode ? (
            (favoritesMode ? favorites : movies).length > 0 ? (
              renderMovies(favoritesMode ? favorites : movies)
            ) : (
              <div className="empty-state">
                <Heart size={38} />
                <h3>
                  {favoritesMode ? "No favorites yet" : "No movies found"}
                </h3>
                <p>
                  {favoritesMode
                    ? "Save movies with the heart button and they’ll be waiting here."
                    : "Try another title or explore our movie collection."}
                </p>
              </div>
            )
          ) : (
            <>
              {renderSection("Trending This Week", trending, "trending")}
              {renderSection("Popular Movies", popular, "popular")}
              {renderSection("Top Rated Movies", topRated, "top-rated")}

              <section className="movie-section">
                <div className="section-heading">
                  <h2>
                    <Heart size={20} /> Your Favorites
                  </h2>
                </div>

                {favorites.length > 0
                  ? renderMovies(favorites)
                  : (
                    <p className="muted">
                      Save movies with the heart button and they’ll appear here.
                    </p>
                  )}
              </section>
            </>
          )}
        </div>
      </main>

      {selectedMovie && (
        <MovieDetails
          key={selectedMovie.id}
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          isFavorite={favorites.some((item) => item.id === selectedMovie.id)}
          onFavorite={() => toggleFavorite(selectedMovie)}
        />
      )}
    </div>
  );
}
