"use client";

import { useState, useCallback } from "react";
import { Search } from "lucide-react";
import { COLORS } from "@/constants/colors";

const SearchBar = ({
  placeholder = "Search...",
  onSearch,
  debounceMs = 300,
  className = "",
  style = {},
}) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const debouncedSearch = useCallback(
    (searchTerm) => {
      const handler = setTimeout(() => {
        setDebouncedQuery(searchTerm);
        if (onSearch) {
          onSearch(searchTerm);
        }
      }, debounceMs);

      return () => {
        clearTimeout(handler);
      };
    },
    [onSearch, debounceMs]
  );

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    }
  };

  const handleClear = () => {
    setQuery("");
    setDebouncedQuery("");
    if (onSearch) {
      onSearch("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 16px",
        backgroundColor: COLORS.background.secondary,
        borderRadius: "8px",
        border: `1px solid ${COLORS.border}`,
        ...style,
      }}
    >
      <Search size={20} color={COLORS.text.secondary} />
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          backgroundColor: "transparent",
          fontSize: "14px",
          color: COLORS.text.primary,
          fontFamily: "Inter, Arial, sans-serif",
        }}
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          style={{
            border: "none",
            background: "none",
            cursor: "pointer",
            padding: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke={COLORS.text.secondary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </form>
  );
};

export default SearchBar;
