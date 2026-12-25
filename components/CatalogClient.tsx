// components/CatalogClient.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";

export interface CatalogInitialData {
  products: ProductCardData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface CatalogClientProps {
  initialData: CatalogInitialData;
  fixedTargetPage?: "men" | "women" | "attar" | null;
  initialCategory?: string;
  showCategoryTabs?: boolean;
  showSearchInput?: boolean;
  itemLabel?: string;
}

export function CatalogClient({
  initialData,
  fixedTargetPage = null,
  initialCategory = "all",
  showCategoryTabs = false,
  showSearchInput = false,
  itemLabel = "signature creations",
}: CatalogClientProps) {
  const [products, setProducts] = useState<ProductCardData[]>(initialData.products);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialData.page || 1);
  const [totalPages, setTotalPages] = useState(initialData.totalPages || 1);
  const [totalItems, setTotalItems] = useState(initialData.total || 0);
  const [selectedCategory, setSelectedCategory] = useState(
    fixedTargetPage || initialCategory || "all"
  );
  const [sortBy, setSortBy] = useState("featured");
  const [localSearch, setLocalSearch] = useState("");

  const limit = initialData.limit || 20;
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Skip duplicate fetch on mount when initial SSR data matches default filter state
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          page: currentPage.toString(),
          limit: limit.toString(),
          sort: sortBy,
        });

        const target = fixedTargetPage || selectedCategory;
        if (target && target !== "all") {
          queryParams.set("targetPage", target);
        }

        if (localSearch.trim()) {
          queryParams.set("search", localSearch.trim());
        }

        const res = await fetch(`/api/products?${queryParams.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();

        setProducts(data.products || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.total || 0);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== "AbortError") {
          console.error("Failed to load catalog products:", err);
        }
      } finally {
        setLoading(false);
      }
    }, localSearch ? 220 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [currentPage, selectedCategory, sortBy, localSearch, fixedTargetPage, limit]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mb-6 capitalize">
        Curated {itemLabel}
      </h2>
      {/* Filter & Sorting Bar */}
      <div className="bg-obsidian-900/80 border border-neutral-800 rounded-2xl p-4 sm:p-5 mb-10 backdrop-blur-md shadow-luxury flex flex-col lg:flex-row items-center justify-between gap-4">
        {showCategoryTabs ? (
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {[
              { id: "all", label: "All Fragrances" },
              { id: "men", label: "Men's Perfumes" },
              { id: "women", label: "Women's Perfumes" },
              { id: "attar", label: "Pure Attar & Oud" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  selectedCategory === cat.id
                    ? "bg-gradient-to-r from-gold-600 via-gold to-gold-400 text-obsidian-950 shadow-gold-glow"
                    : "bg-obsidian-950 text-neutral-400 hover:text-ivory border border-neutral-800 hover:border-gold/40"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-neutral-400">
            Discovering <span className="text-gold font-bold">{totalItems}</span> {itemLabel}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          {showSearchInput && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCurrentPage(1);
              }}
              className="relative w-full sm:w-60"
            >
              <input
                type="text"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter by scent note..."
                aria-label="Filter fragrances by scent note"
                className="w-full bg-obsidian-950 border border-neutral-700/80 rounded-xl py-2 pl-9 pr-3 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold"
              />
              <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
            </form>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <ArrowUpDown size={14} className="text-gold shrink-0 hidden sm:inline" />
            <label htmlFor="catalog-sort" className="sr-only">
              Sort fragrances
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto bg-obsidian-950 border border-neutral-700/80 rounded-xl py-2 px-3 text-xs text-ivory focus:outline-none focus:border-gold"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">New Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 sm:h-96 rounded-2xl bg-neutral-900/60 border border-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={limit}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </>
      ) : (
        <div className="text-center py-20 bg-obsidian-900/40 rounded-2xl border border-neutral-800">
          <p className="text-base text-neutral-300 font-serif">
            No fragrances found matching your current filter.
          </p>
          {(showCategoryTabs || showSearchInput) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(fixedTargetPage || "all");
                setLocalSearch("");
                setCurrentPage(1);
              }}
              className="mt-4 px-6 py-2.5 rounded-full text-xs font-semibold bg-gold text-obsidian-950"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
