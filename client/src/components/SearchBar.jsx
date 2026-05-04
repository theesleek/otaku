import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import useDebounce from "../hooks/useDebounce";
import { searchContent } from "../api/searchApi";

const SearchBar = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("auto");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const debounced = useDebounce(query);

  useEffect(() => {
    const load = async () => {
      if (!debounced.trim()) {
        setResults([]);
        setError("");
        return;
      }
      setLoading(true);
      setError("");
      try {
        const items = await searchContent({ query: debounced, type: searchType });
        setResults(items);
      } catch {
        setResults([]);
        setError("Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [debounced, searchType]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative"
    >
      <div className="grid gap-2 sm:grid-cols-[1fr_180px]">
        <motion.input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search anime, manga, manhwa, or movies..."
          whileFocus={{ scale: 1.01 }}
          className="glass-input w-full px-4 py-3 text-[var(--text-primary)] outline-none ring-indigo-500 transition focus:ring-2"
        />
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
          className="glass-input px-3 py-3 text-sm capitalize text-[var(--text-primary)]"
        >
          <option value="auto">auto detect</option>
          <option value="anime">anime only</option>
          <option value="manga">manga only</option>
          <option value="manhwa">manhwa only</option>
          <option value="movie">movies only</option>
        </select>
      </div>
      {(loading || results.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel absolute z-10 mt-2 max-h-80 w-full overflow-y-auto p-2 shadow-xl"
        >
          {loading && <p className="p-2 text-sm text-zinc-400">Searching...</p>}
          {!loading && error && <p className="p-2 text-sm text-red-400">{error}</p>}
          {!loading && !error && results.length === 0 && (
            <p className="p-2 text-sm text-zinc-400">No matches found.</p>
          )}
          {!loading &&
            !error &&
            results.map((result, index) => (
              <button
                key={`${result.title}-${index}`}
                type="button"
                onClick={() => {
                  onSelect(result);
                  setResults([]);
                  setQuery("");
                }}
                className="mb-1 flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-[#1f2937]"
              >
                {result.coverImage ? (
                  <img
                    src={result.coverImage}
                    alt={result.title}
                    className="h-14 w-10 rounded object-cover"
                  />
                ) : (
                  <div className="h-14 w-10 rounded bg-[#374151]" />
                )}
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{result.title}</p>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    {result.type} {result.source ? `• ${result.source}` : ""}
                  </p>
                </div>
              </button>
            ))}
        </motion.div>
      )}
    </motion.div>
  );
};

export default SearchBar;
