
var LATADD_BASE = "https://lat-add.lzid.me/hQutA4ZNwiIVdaQUwWzW6a98ABD-fw79";

WidgetMetadata = {
  id: "latadd.anime.movies",
  title: "LAT-ADD Anime Movies",
  version: "0.3.0",
  requiredVersion: "0.0.1",
  description: "Películas de anime LAT-ADD con recursos de reproducción.",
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
    },
    {
      id: "loadResource",
      title: "Cargar reproducción LAT-ADD",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
    }
  ]
};

// CATÁLOGO DE PELÍCULAS
async function animeMovies(params) {
  var page = params && params.page ? Number(params.page) : 1;
  if (!Number.isFinite(page) || page < 1) page = 1;

  var skip = (page - 1) * 20;
  var url = LATADD_BASE +
    "/catalog/movie/lat-add_anime_movies.json?skip=" + skip;

  var response = await Widget.http.get(url, {
    headers: { "Accept": "application/json" }
  });

  var payload = response && response.data;
  var metas = payload && Array.isArray(payload.metas)
    ? payload.metas
    : [];

  return metas.map(function(item) {
    return {
      id: item.id,
      type: "imdb",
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

// RECURSOS DE REPRODUCCIÓN
async function loadResource(params) {
  console.log("LAT-ADD parámetros:", params);

  params = params || {};

  var receivedId =
    params.imdbId ||
    params.id ||
    params.link;

  if (!receivedId) {
    throw new Error("No se recibió el ID de la película.");
  }

  var match = String(receivedId).match(/tt\d+/);

  if (!match) {
    throw new Error("No se encontró un ID IMDb: " + receivedId);
  }

  var imdbId = match[0];

  var url = LATADD_BASE +
    "/stream/movie/" + imdbId + ".json";

  var response = await Widget.http.get(url, {
    headers: {
      "Accept": "application/json"
    }
  });

  var payload = response && response.data;
  var streams = payload && Array.isArray(payload.streams)
    ? payload.streams
    : [];

  var resources = streams
    .filter(function(stream) {
      return stream &&
        stream.url &&
        !(stream.behaviorHints &&
          stream.behaviorHints.notWebReady === true);
    })
    .map(function(stream, index) {
      return {
        name: stream.name || ("LAT-ADD " + (index + 1)),
        description: stream.title || "Fuente LAT-ADD",
        url: stream.url
      };
    });

  if (resources.length === 0) {
    throw new Error(
      "No se encontraron recursos compatibles para " + imdbId
    );
  }

  return resources;
}


