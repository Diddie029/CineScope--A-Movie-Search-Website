
import { useEffect, useState } from "react";
import { X, Star, Calendar, Clock, Heart, ArrowLeft } from "lucide-react";

export default function MovieDetails({
  movie,
  onClose,
  isFavorite = false,
  onFavorite
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!movie) return null;

  const trailer = movie.videos?.results?.find(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      video.official
  ) || movie.videos?.results?.find(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer"
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-details-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="close-button"
          onClick={onClose}
          aria-label="Close movie details"
        >
          <X size={22} />
        </button>

        <div
          className="details-backdrop"
          style={{
            backgroundImage: movie.backdrop_url
              ? `linear-gradient(to top, #101014, transparent), url(${movie.backdrop_url})`
              : "none"
          }}
        />

        <div className="details-content">
          <div className="details-heading">
            {movie.poster_url && !imageFailed ? (
              <img
                src={movie.poster_url}
                alt={`${movie.title} poster`}
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="details-poster-placeholder">
                Poster unavailable
              </div>
            )}

            <div>
              <h2 id="movie-details-title">{movie.title}</h2>
              {movie.release_date && (
                <p className="details-year">
                  {movie.release_date.slice(0, 4)}
                </p>
              )}

              <p>
                <Calendar size={15} />
                {movie.release_date || "Unknown release date"}
              </p>

              <p>
                <Star size={15} />
                {movie.vote_average?.toFixed(1) || "N/A"} / 10
              </p>

              {movie.runtime > 0 && (
                <p>
                  <Clock size={15} />
                  {movie.runtime} minutes
                </p>
              )}

              {onFavorite && (
                <button
                  className={`details-favorite${isFavorite ? " is-favorite" : ""}`}
                  type="button"
                  aria-pressed={isFavorite}
                  onClick={onFavorite}
                >
                  <Heart
                    size={17}
                    fill={isFavorite ? "currentColor" : "none"}
                  />
                  {isFavorite ? "Saved to favorites" : "Add to favorites"}
                </button>
              )}
            </div>
          </div>

          <h3>Overview</h3>
          <p className="overview">
            {movie.overview || "No overview available."}
          </p>

          <h3>Genres</h3>
          <div className="genre-tags">
            {movie.genres?.map((genre) => (
              <span key={genre.id}>{genre.name}</span>
            ))}
          </div>

          {movie.production_companies?.length > 0 && (
            <>
              <h3>Production</h3>
              <div className="production-list">
                {movie.production_companies.map((company) => (
                  <span key={company.id}>{company.name}</span>
                ))}
              </div>
            </>
          )}

          {movie.credits?.cast?.length > 0 && (
            <>
              <h3>Top Cast</h3>
              <div className="cast-list">
                {movie.credits.cast.slice(0, 6).map((person) => (
                  <span key={person.cast_id || person.id}>
                    {person.name}
                  </span>
                ))}
              </div>
            </>
          )}

          {trailer && (
            <a
              className="trailer-button"
              href={`https://www.youtube.com/watch?v=${trailer.key}`}
              target="_blank"
              rel="noreferrer"
            >
              Watch Trailer
            </a>
          )}

          <button className="details-back-button" onClick={onClose}>
            <ArrowLeft size={16} />
            Back to discovery
          </button>
        </div>
      </div>
    </div>
  );
}
