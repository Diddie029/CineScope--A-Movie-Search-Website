import { Heart, Star } from "lucide-react";
import { useState } from "react";

export default function MovieCard({
  movie,
  onClick,
  isFavorite = false,
  onFavorite
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="movie-card">
      <button className="movie-card-open" onClick={onClick}>
        <div className="poster-container">
          {movie.poster_url && !imageFailed ? (
            <img
              src={movie.poster_url}
              alt={`${movie.title} poster`}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="poster-placeholder">
              <span>{movie.title}</span>
              <small>Poster unavailable</small>
            </div>
          )}

          <div className="rating">
            <Star size={13} fill="currentColor" />
            {typeof movie.vote_average === "number"
              ? movie.vote_average.toFixed(1)
              : "N/A"}
          </div>
        </div>

        <div className="movie-info">
          <h3>{movie.title}</h3>
          <span>
            {movie.release_date?.slice(0, 4) || "Release date unknown"}
          </span>
        </div>
      </button>

      {onFavorite && (
        <button
          className={`favorite-button${isFavorite ? " is-favorite" : ""}`}
          type="button"
          aria-label={
            isFavorite
              ? `Remove ${movie.title} from favorites`
              : `Add ${movie.title} to favorites`
          }
          aria-pressed={isFavorite}
          title={isFavorite ? "Saved to favorites" : "Add to favorites"}
          onClick={onFavorite}
        >
          <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
          {isFavorite && <span>Saved</span>}
        </button>
      )}
    </article>
  );
}
