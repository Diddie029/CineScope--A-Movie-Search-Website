
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

import httpx

from app import movie_service

app = FastAPI(
    title="CineScope API",
    description="Backend API for the CineScope movie discovery platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to CineScope API",
        "status": "running"
    }


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "CineScope"
    }


@app.get("/api/movies/trending")
async def trending_movies():
    try:
        movies = await movie_service.get_trending_movies()
        return {"results": movies}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/popular")
async def popular_movies():
    try:
        movies = await movie_service.get_popular_movies()
        return {"results": movies}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/top-rated")
async def top_rated_movies():
    try:
        movies = await movie_service.get_top_rated_movies()
        return {"results": movies}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/search")
async def search_movies(
    query: str = Query(..., min_length=1)
):
    try:
        movies = await movie_service.search_movies(query)
        return {"results": movies}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/genres")
async def movie_genres():
    try:
        genres = await movie_service.get_movie_genres()
        return {"results": genres}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/discover")
async def discover_movies(
    genre_id: int = Query(..., gt=0),
    page: int = Query(1, ge=1)
):
    try:
        movies = await movie_service.discover_movies(
            genre_id,
            page
        )

        return {"results": movies}

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/movies/{movie_id}")
async def movie_details(movie_id: int):
    if movie_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid movie ID"
        )

    try:
        movie = await movie_service.get_movie_details(movie_id)
        return movie

    except httpx.HTTPStatusError as error:
        if error.response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Movie not found"
            )

        raise HTTPException(
            status_code=502,
            detail="TMDB service error"
        )

    except (httpx.HTTPError, RuntimeError) as error:
        raise HTTPException(status_code=502, detail=str(error))
