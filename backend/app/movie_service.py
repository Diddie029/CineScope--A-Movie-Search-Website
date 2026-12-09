
import os
import httpx

from dotenv import load_dotenv

load_dotenv()

TMDB_BASE_URL = os.getenv(
    "TMDB_BASE_URL",
    "https://api.themoviedb.org/3"
)

TMDB_ACCESS_TOKEN = os.getenv("TMDB_ACCESS_TOKEN")

IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"


async def tmdb_request(endpoint: str, params: dict = None):
    if not TMDB_ACCESS_TOKEN:
        raise RuntimeError("TMDB access token is not configured.")

    headers = {
        "Authorization": f"Bearer {TMDB_ACCESS_TOKEN}",
        "accept": "application/json"
    }

    url = f"{TMDB_BASE_URL}{endpoint}"

    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.get(
            url,
            headers=headers,
            params=params or {}
        )

        response.raise_for_status()
        return response.json()


def format_movie(movie: dict):
    """Add convenient poster and backdrop URLs."""

    movie["poster_url"] = (
        f"{IMAGE_BASE_URL}{movie['poster_path']}"
        if movie.get("poster_path")
        else None
    )

    movie["backdrop_url"] = (
        f"{IMAGE_BASE_URL}{movie['backdrop_path']}"
        if movie.get("backdrop_path")
        else None
    )

    return movie


async def get_trending_movies():
    data = await tmdb_request("/trending/movie/week")

    return [
        format_movie(movie)
        for movie in data.get("results", [])
    ]


async def get_popular_movies():
    data = await tmdb_request("/movie/popular")

    return [
        format_movie(movie)
        for movie in data.get("results", [])
    ]


async def get_top_rated_movies():
    data = await tmdb_request("/movie/top_rated")

    return [
        format_movie(movie)
        for movie in data.get("results", [])
    ]


async def search_movies(query: str):
    data = await tmdb_request(
        "/search/movie",
        {
            "query": query,
            "include_adult": "false"
        }
    )

    return [
        format_movie(movie)
        for movie in data.get("results", [])
    ]


async def get_movie_details(movie_id: int):
    movie = await tmdb_request(
        f"/movie/{movie_id}",
        {
            "append_to_response": "credits,videos"
        }
    )

    return format_movie(movie)


async def get_movie_genres():
    data = await tmdb_request("/genre/movie/list")

    return data.get("genres", [])


async def discover_movies(genre_id: int, page: int = 1):
    data = await tmdb_request(
        "/discover/movie",
        {
            "with_genres": genre_id,
            "page": page,
            "sort_by": "popularity.desc"
        }
    )

    return [
        format_movie(movie)
        for movie in data.get("results", [])
    ]
