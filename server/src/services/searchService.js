const MOVIE_HINTS = /\b(movie|film|cinema|hollywood|bollywood|netflix|tmdb)\b/i;
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

const normalizeText = (value) => (value || "").trim();

const toItemShape = ({
  title,
  type,
  coverImage,
  genres = [],
  description,
  source,
  externalId,
}) => ({
  title: normalizeText(title),
  type,
  coverImage: coverImage || "",
  genres,
  description: normalizeText(description) || "No description available.",
  source,
  externalId,
});

const mapJikanType = (entry) => {
  const rawType = (entry.type || "").toLowerCase();
  if (rawType.includes("manhwa")) return "manhwa";
  if (rawType.includes("manga")) return "manga";
  return "anime";
};

const searchJikan = async (query, kind = "auto") => {
  const encoded = encodeURIComponent(query);

  const shouldSearchAnime = kind === "auto" || kind === "anime";
  const shouldSearchManga = kind === "auto" || kind === "manga" || kind === "manhwa";

  const requests = [];
  if (shouldSearchAnime) {
    requests.push(fetch(`https://api.jikan.moe/v4/anime?q=${encoded}&limit=6`).then((r) => r.json()));
  }
  if (shouldSearchManga) {
    requests.push(fetch(`https://api.jikan.moe/v4/manga?q=${encoded}&limit=6`).then((r) => r.json()));
  }

  if (!requests.length) return [];

  const payloads = await Promise.all(requests);
  return payloads
    .flatMap((payload) => payload?.data || [])
    .map((entry) =>
      toItemShape({
        title: entry.title,
        type: mapJikanType(entry),
        coverImage: entry.images?.jpg?.large_image_url || entry.images?.jpg?.image_url || "",
        genres: (entry.genres || []).map((genre) => genre.name),
        description: entry.synopsis || entry.background,
        source: "jikan",
        externalId: String(entry.mal_id),
      })
    );
};

const searchTmdb = async (query) => {
  const key = process.env.TMDB_API_KEY;
  if (!key) return [];

  const encoded = encodeURIComponent(query);
  const searchRes = await fetch(
    `https://api.themoviedb.org/3/search/movie?api_key=${key}&query=${encoded}&include_adult=false&page=1`
  );
  const searchData = await searchRes.json();
  if (!Array.isArray(searchData.results)) return [];

  const top = searchData.results.slice(0, 8);
  const detailRows = await Promise.all(
    top.map(async (movie) => {
      const detailsRes = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${key}&language=en-US`
      );
      const details = await detailsRes.json();
      return { movie, details };
    })
  );

  return detailRows
    .filter(({ details }) => details && !details.status_code)
    .map(({ movie, details }) =>
      toItemShape({
        title: movie.title,
        type: "movie",
        coverImage: movie.poster_path ? `${TMDB_IMAGE_BASE}${movie.poster_path}` : "",
        genres: Array.isArray(details.genres) ? details.genres.map((genre) => genre.name) : [],
        description: movie.overview || `Released: ${movie.release_date || "Unknown"}`,
        source: "tmdb",
        externalId: String(movie.id),
      })
    );
};

const rankResults = (query, items) => {
  const q = query.toLowerCase();
  return items
    .map((item) => ({
      ...item,
      score: item.title.toLowerCase() === q ? 3 : item.title.toLowerCase().startsWith(q) ? 2 : 1,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ score, ...item }) => item);
};

const dedupe = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.title.toLowerCase()}::${item.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const searchAllContent = async ({ query, type = "auto" }) => {
  const trimmed = normalizeText(query);
  if (!trimmed) return [];

  const movieFirst = type === "movie" || (type === "auto" && MOVIE_HINTS.test(trimmed));
  const fetchMovies = type === "auto" || type === "movie";
  const fetchJikan = type !== "movie";

  let movieResults = [];
  let jikanResults = [];

  if (fetchMovies && fetchJikan) {
    [movieResults, jikanResults] = await Promise.all([searchTmdb(trimmed), searchJikan(trimmed, "auto")]);
  } else if (fetchMovies) {
    movieResults = await searchTmdb(trimmed);
  } else if (fetchJikan) {
    jikanResults = await searchJikan(trimmed, type);
  }

  const merged = movieFirst ? [...movieResults, ...jikanResults] : [...jikanResults, ...movieResults];
  return rankResults(trimmed, dedupe(merged));
};

module.exports = { searchAllContent };
