
import { Star } from "lucide-react";

export default function MovieCard({ movie, onClick }) {
  return (
    <article
      className="movie-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter") onClick();
      }}
    >
      <div className="poster-container">
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading="lazy"
          />
        ) : (
          <div className="poster-placeholder">
            No poster available
          </div>
        )}

        <div className="rating">
          <Star size={13} fill="currentColor" />
          {movie.vote_average?.toFixed(1) ?? "N/A"}
        </div>
      </div>

      <div className="movie-info">
        <h3>{movie.title}</h3>

        <span>
          {movie.release_date?.slice(0, 4) || "Release date unknown"}
        </span>
      </div>
    </article>
  );
}
