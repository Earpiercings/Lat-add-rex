
// LAT-ADD para Rex — prueba inicial
// Versión 0.1.0 — solo catálogo de películas de anime

var LATADD_BASE = "https://lat-add.lzid.me/hQutA4ZNwiIVdaQUwWzW6a98ABD-fw79";

WidgetMetadata = {
  id: "latadd.anime.movies",
  title: "LAT-ADD Anime Movies",
  version: "0.1.0",
  requiredVersion: "0.0.1",
  description: "Catálogo experimental de películas de anime de LAT-ADD.",
  author: "LAT-ADD Rex community test",
  site: "https://github.com/Earpiercings/Lat-add-rex",
  modules: [
    {
      id: "animeMovies",
      title: "Películas de anime",
      functionName: "animeMovies",
      params: [
        {
          name: "page",
          title: "Página",
          type: "page"
        }
      ]
    }
  ]
};

async function animeMovies(params) {
  var page = params && params.page ? Number(params.page) : 1;
  if (!Number.isFinite(page) || page < 1) page = 1;

  var skip = (page - 1) * 20;
  var url = LATADD_BASE +
    "/catalog/movie/lat-add_anime_movies.json?skip=" + skip;

  var response = await Widget.http.get(url, {
    headers: {
      "Accept": "application/json"
    }
  });

  if (!response || !response.data) {
    throw new Error("LAT-ADD no devolvió datos del catálogo.");
  }

  var payload = response.data;
  var metas = payload && Array.isArray(payload.metas)
    ? payload.metas
    : [];

  return metas.map(function (item) {
    return {
      id: item.id,
      type: "tmdb",
      title: item.name || item.title || "Sin título",
      description: item.description || item.overview || "",
      releaseDate: item.releaseInfo || item.release_date || "",
      posterPath: item.poster || item.posterPath || "",
      backdropPath: item.background || item.backdrop || "",
      rating: item.imdbRating
        ? Number(item.imdbRating)
        : undefined,
      mediaType: "movie",
      genreTitle: Array.isArray(item.genres)
        ? item.genres.join(", ")
        : ""
    };
  });
}
