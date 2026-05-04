import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const statuses = ["Watching", "Reading", "Completed", "Dropped", "Plan"];

const ItemModal = ({ selected, onClose, onSave }) => {
  const [form, setForm] = useState(selected);

  useEffect(() => {
    setForm(selected);
  }, [selected]);

  if (!form) return null;

  const handleSave = () => {
    const parsedTags = typeof form.tags === "string"
      ? form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : form.tags || [];
    onSave({ ...form, tags: parsedTags });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="glass-panel w-full max-w-xl p-5"
      >
        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Add / Edit Item</h2>
        <div className="space-y-3">
          <input
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            className="glass-input w-full px-3 py-2"
            placeholder="Title"
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="modal-select w-full rounded px-3 py-2 capitalize"
            >
              <option value="anime">anime</option>
              <option value="manga">manga</option>
              <option value="manhwa">manhwa</option>
              <option value="movie">movie</option>
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="modal-select w-full rounded px-3 py-2"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.rating}
              onChange={(e) => setForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
              className="glass-input rounded px-3 py-2"
              placeholder="Rating"
            />
          </div>
          <input
            value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
            className="glass-input w-full px-3 py-2"
            placeholder="Tags (comma separated)"
          />
          <textarea
            rows="4"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className="glass-input w-full px-3 py-2"
            placeholder="Description"
          />
        </div>
        <div className="mt-4 flex justify-end gap-3">
          <motion.button
            type="button"
            onClick={onClose}
            whileTap={{ scale: 0.97 }}
            className="rounded bg-[#1f2937] px-4 py-2 text-sm text-[var(--text-primary)] transition hover:bg-[#374151]"
          >
            Cancel
          </motion.button>
          <motion.button
            type="button"
            onClick={handleSave}
            whileTap={{ scale: 0.97 }}
            className="premium-btn rounded px-4 py-2 text-sm font-semibold"
          >
            Save
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default ItemModal;
