
const API_URL = import.meta.env.VITE_API_URL;

async function request(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Unable to fetch movie data");
  }

  return response.json();
}

export const movieAPI = {
  trending: () => request("/movies/trending"),

  popular: () => request("/movies/popular"),

  topRated: () => request("/movies/top-rated"),

  genres: () => request("/movies/genres"),

  search: (query) =>
    request(`/movies/search?query=${encodeURIComponent(query)}`),

  discover: (genreId) =>
    request(`/movies/discover?genre_id=${genreId}`),

  details: (id) => request(`/movies/${id}`),
};
