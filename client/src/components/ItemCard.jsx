import { motion } from "framer-motion";

const ItemCard = ({ item, onEdit, onDelete }) => (
  <motion.article
    layout
    variants={{
      hidden: { opacity: 0, y: 18 },
      show: { opacity: 1, y: 0 },
    }}
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ scale: 1.04, y: -4 }}
    transition={{ type: "spring", stiffness: 260, damping: 20 }}
    className="glass-panel group overflow-hidden transition-shadow hover:shadow-[var(--shadow-elevated)]"
  >
    <div className="aspect-[2/3] overflow-hidden bg-[#1f2937]">
      {item.coverImage ? (
        <img
          src={item.coverImage}
          alt={item.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[var(--text-secondary)]">No cover</div>
      )}
    </div>
    <div className="space-y-2 p-3">
      <h3 className="truncate text-base font-semibold text-[var(--text-primary)]">{item.title}</h3>
      <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
        <span>{item.status}</span>
        <span className="text-[var(--highlight)]">{Number(item.rating).toFixed(1)}</span>
      </div>
      <div className="flex gap-2">
        <motion.button
          type="button"
          onClick={() => onEdit(item)}
          whileTap={{ scale: 0.97 }}
          className="secondary-btn flex-1 rounded py-1 text-xs"
        >
          Edit
        </motion.button>
        <motion.button
          type="button"
          onClick={() => onDelete(item._id)}
          whileTap={{ scale: 0.97 }}
          className="flex-1 rounded bg-[#7f1d1d] py-1 text-xs text-white transition hover:bg-[#991b1b]"
        >
          Delete
        </motion.button>
      </div>
    </div>
  </motion.article>
);

export default ItemCard;
