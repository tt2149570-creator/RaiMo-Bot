"use client";
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  ShoppingCart,
  ExternalLink,
  Tag,
  Gamepad2,
  Package,
  Layers,
  Cpu
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import Link from "next/link";

const categories = [
  { name: "ALL", id: "ALL", icon: Layers },
  { name: "GAME ACCOUNTS", id: "GAME_ACCOUNTS", icon: Gamepad2 },
  { name: "ITEMS", id: "ITEMS", icon: Package },
  { name: "SERVICES", id: "SERVICES", icon: Cpu },
  { name: "DIGITAL", id: "DIGITAL_PRODUCTS", icon: Tag },
  { name: "OTHERS", id: "OTHERS", icon: ExternalLink },
];

export default function MarketplacePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [activeCategory, search]);

  const fetchProducts = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory !== "ALL") params.append("category", activeCategory);
    if (search) params.append("search", search);

    const res = await fetch(`/api/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black">MARKETPLACE</h2>
          <p className="text-zinc-500">Find the best deals in Zemenit Coins.</p>
        </div>

        <div className="relative max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all",
              activeCategory === cat.id
                ? "bg-yellow-500 text-zinc-950 shadow-lg shadow-yellow-500/20"
                : "bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            )}
          >
            <cat.icon size={18} />
            <span className="whitespace-nowrap">{cat.name}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-3xl h-96 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Link
              href={`/marketplace/${product.id}`}
              key={product.id}
              className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden hover:border-yellow-500/50 transition-all flex flex-col"
            >
              <div className="aspect-square bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden">
                <img
                  src={product.images[0] || "https://placehold.co/600x600?text=Product"}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 bg-zinc-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
                  {product.category.replace("_", " ")}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg group-hover:text-yellow-500 transition-colors line-clamp-1">{product.name}</h3>
                </div>
                <p className="text-zinc-500 text-sm line-clamp-2 mb-4 flex-1">{product.description}</p>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase">Price</span>
                    <span className="text-xl font-black text-yellow-500">{formatPrice(product.price)}</span>
                  </div>
                  <div className="bg-yellow-500/10 text-yellow-500 p-2.5 rounded-xl">
                    <ShoppingCart size={20} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && products.length === 0 && (
        <div className="py-20 text-center space-y-4 bg-zinc-900/50 rounded-3xl border-2 border-dashed border-zinc-800">
          <div className="bg-zinc-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-zinc-500">
            <Search size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold">No products found</h3>
            <p className="text-zinc-500">Try adjusting your filters or search terms.</p>
          </div>
        </div>
      )}
    </div>
  );
}
