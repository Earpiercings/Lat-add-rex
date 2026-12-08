async function loadResource(params) {
  params = params || {};
  console.log("params: " + JSON.stringify(params));

  var imdbId = params.imdbId || "";
  var raw = String(params.id || params.link || "").replace(/^imdb:/, "");
  if (!imdbId && /^tt\d+$/.test(raw)) imdbId = raw;

  var isTv = params.type === "tv";
  if (!imdbId && params.tmdbId) {
    var ext = await Widget.tmdb.get(
      "/" + (isTv ? "tv" : "movie") + "/" + params.tmdbId + "/external_ids"
    );
    var d = ext && (ext.data || ext);
    imdbId = d && d.imdb_id;
  }
  if (!imdbId) throw new Error("Sin IMDb ID. params: " + JSON.stringify(params));

  var path = isTv
    ? "series/" + imdbId + ":" + (params.season || 1) + ":" + (params.episode || 1)
    : "movie/" + imdbId;
  var url = LATADD_BASE + "/stream/" + path + ".json";
  console.log("GET " + url);

  var response = await Widget.http.get(url, {
    headers: { "Accept": "application/json" }
  });
  var payload = response && response.data;
  var streams = payload && Array.isArray(payload.streams) ? payload.streams : [];
  console.log("streams recibidos: " + streams.length);

  var playable = streams.filter(function (s) { return s && s.url; });
  if (!playable.length) throw new Error("Sin streams con url (" + streams.length + " recibidos).");

  return playable.map(function (s, i) {
    var h = s.behaviorHints && s.behaviorHints.proxyHeaders;
    var item = {
      name: s.name || ("LAT-ADD " + (i + 1)),
      description: s.title || "Fuente de LAT-ADD",
      url: s.url
    };
    if (h && h.request) item.headers = h.request;
    return item;
  });
}
