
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
    setSelectedGenre(null);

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
    setSelectedGenre(null);
    setMovies(favorites);
    setQuery("");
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
                    : query || "Your Favorites"}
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
            movies.length > 0 ? (
              renderMovies(movies)
            ) : (
              <div className="empty-state">
                <Search size={38} />
                <h3>No movies found</h3>
                <p>Try another title or explore our movie collection.</p>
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

                {favorites.length > 0 ? (
                  <div className="movie-grid">
                    {favorites.map((movie) => (
                      <div className="favorite-wrapper" key={movie.id}>
                        <MovieCard
                          movie={movie}
                          onClick={() => openMovie(movie)}
                        />
                        <button
                          className="remove-favorite"
                          onClick={() => toggleFavorite(movie)}
                        >
                          Remove from favorites
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted">
                    Your favorite movies will appear here.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      {selectedMovie && (
        <MovieDetails
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}
