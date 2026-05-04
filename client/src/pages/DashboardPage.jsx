import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import ItemCard from "../components/ItemCard";
import ItemModal from "../components/ItemModal";
import { addItem, deleteItem, getItems, updateItem } from "../api/itemsApi";
import { useAuth } from "../context/AuthContext";

const InteractiveBackground = lazy(() => import("../components/InteractiveBackground"));
const BASE_GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Psychological",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

const emptyDraft = {
  title: "",
  type: "anime",
  status: "Plan",
  rating: 0,
  genres: [],
  tags: [],
  coverImage: "",
  description: "",
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [activeItem, setActiveItem] = useState(null);
  const [filters, setFilters] = useState({
    type: "all",
    status: "all",
    genre: "all",
    rating: 0,
    sort: "latest",
  });

  useEffect(() => {
    document.title = `${user?.username || "OtakuVault"}'s Records`;
  }, [user]);

  useEffect(() => {
    const loadItems = async () => {
      const data = await getItems();
      setItems(data);
    };
    loadItems();
  }, []);

  const genreOptions = useMemo(() => {
    const allGenres = items.flatMap((item) => item.genres || []);
    return [...new Set([...BASE_GENRES, ...allGenres])].sort((a, b) => a.localeCompare(b));
  }, [items]);

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      const typePass = filters.type === "all" || item.type === filters.type;
      const statusPass = filters.status === "all" || item.status === filters.status;
      const genrePass =
        filters.genre === "all" || (item.genres || []).some((genre) => genre === filters.genre);
      const ratingPass = Number(item.rating) >= Number(filters.rating);
      return typePass && statusPass && genrePass && ratingPass;
    });

    if (filters.sort === "rating") {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [items, filters]);

  const saveItem = async (item) => {
    if (item._id) {
      const updated = await updateItem(item._id, item);
      setItems((prev) => prev.map((p) => (p._id === item._id ? updated : p)));
    } else {
      const created = await addItem(item);
      setItems((prev) => [created, ...prev]);
    }
    setActiveItem(null);
  };

  const handleDelete = async (id) => {
    await deleteItem(id);
    setItems((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      <div className="animated-backdrop" />
      <Suspense fallback={null}>
        <InteractiveBackground selectedGenre={filters.genre === "all" ? "default" : filters.genre} />
      </Suspense>
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mx-auto max-w-7xl space-y-6 px-4 py-6"
      >
        <SearchBar onSelect={(selected) => setActiveItem({ ...emptyDraft, ...selected })} />

        <div className="glass-panel grid gap-3 p-4 sm:grid-cols-5">
          <select
            value={filters.type}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
            className="glass-input px-2 py-2 capitalize"
          >
            <option value="all">all types</option>
            <option value="anime">anime</option>
            <option value="manga">manga</option>
            <option value="manhwa">manhwa</option>
            <option value="movie">movie</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            className="glass-input px-2 py-2"
          >
            <option value="all">all status</option>
            <option value="Watching">Watching</option>
            <option value="Reading">Reading</option>
            <option value="Completed">Completed</option>
            <option value="Dropped">Dropped</option>
            <option value="Plan">Plan</option>
          </select>
          <select
            value={filters.genre}
            onChange={(e) => setFilters((prev) => ({ ...prev, genre: e.target.value }))}
            className="glass-input px-2 py-2"
          >
            <option value="all">all genres</option>
            {genreOptions.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            max="10"
            step="0.5"
            value={filters.rating}
            onChange={(e) => setFilters((prev) => ({ ...prev, rating: e.target.value }))}
            className="glass-input px-2 py-2"
            placeholder="Min rating"
          />
          <select
            value={filters.sort}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
            className="glass-input px-2 py-2"
          >
            <option value="latest">latest</option>
            <option value="rating">rating</option>
          </select>
        </div>

        <motion.button
          type="button"
          onClick={() => setActiveItem(emptyDraft)}
          whileTap={{ scale: 0.98 }}
          className="premium-btn rounded px-4 py-2 text-sm font-semibold"
        >
          Add Custom Entry
        </motion.button>

        <AnimatePresence mode="popLayout">
          <motion.section
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: {
                transition: {
                  staggerChildren: 0.05,
                },
              },
            }}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {visibleItems.map((item) => (
              <ItemCard
                key={item._id}
                item={item}
                onEdit={setActiveItem}
                onDelete={handleDelete}
              />
            ))}
          </motion.section>
        </AnimatePresence>
      </motion.main>

      <ItemModal selected={activeItem} onClose={() => setActiveItem(null)} onSave={saveItem} />
    </div>
  );
};

export default DashboardPage;
