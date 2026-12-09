
import { X, Star, Calendar, Clock } from "lucide-react";

export default function MovieDetails({ movie, onClose }) {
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
        onClick={(event) => event.stopPropagation()}
      >
        <button className="close-button" onClick={onClose}>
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
            <img
              src={movie.poster_url}
              alt={movie.title}
            />

            <div>
              <h2>{movie.title}</h2>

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
        </div>
      </div>
    </div>
  );
}
