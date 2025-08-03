import React, { useState } from "react";
import { HistoryItem, ContentType } from "../../types";
import { CONTENT_TYPES } from "../../constants";
import {
  TrashIcon,
  StarIcon,
  PlusCircleIcon,
  ClockIcon,
  TagIcon,
} from "./IconComponents";

interface GeneratorSidebarProps {
  history: HistoryItem[];
  viewingHistoryItemId: string | null;
  onViewHistoryItem: (item: HistoryItem) => void;
  onToggleFavorite: (id: string) => void;
  onPinToCanvas: (item: HistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearAppHistory: () => void;
}

export const GeneratorSidebar: React.FC<GeneratorSidebarProps> = ({
  history,
  viewingHistoryItemId,
  onViewHistoryItem,
  onToggleFavorite,
  onPinToCanvas,
  onDeleteHistoryItem,
  onClearAppHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites" | "recent">("all");

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(diffDays > 365 ? { year: "numeric" } : {}),
    });
  };

  const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Filter and search history
  const filteredHistory = React.useMemo(() => {
    let filtered = history.filter((item) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesInput = item.userInput.toLowerCase().includes(query);
        const matchesType = item.contentType.toLowerCase().includes(query);
        const matchesPlatform = item.platform.toLowerCase().includes(query);
        if (!matchesInput && !matchesType && !matchesPlatform) return false;
      }

      // Category filter
      switch (filter) {
        case "favorites":
          return item.isFavorite;
        case "recent":
          const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
          return item.timestamp > dayAgo;
        default:
          return true;
      }
    });

    // Sort by newest first
    return filtered.sort((a, b) => b.timestamp - a.timestamp);
  }, [history, searchQuery, filter]);

  const favoriteCount = history.filter((item) => item.isFavorite).length;
  const recentCount = history.filter((item) => {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return item.timestamp > dayAgo;
  }).length;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "#0f172a",
        color: "#e2e8f0",
        borderLeft: "1px solid #1e293b",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "2rem 1.5rem 1.5rem",
          borderBottom: "1px solid rgba(30, 41, 59, 0.8)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.5) 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              borderRadius: "0.75rem",
              padding: "0.5rem",
              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
            }}
          >
            📚
          </div>
          <h3
            style={{
              margin: 0,
              fontSize: "1.25rem",
              fontWeight: "700",
              color: "#f1f5f9",
              background: "linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            History
          </h3>
        </div>
        <span
          style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            color: "#e2e8f0",
            padding: "0.5rem 1rem",
            borderRadius: "1.5rem",
            fontSize: "0.875rem",
            fontWeight: "600",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
          }}
        >
          {history.length}
        </span>
      </div>

      {/* Search */}
      <div
        style={{
          padding: "1.5rem 1.5rem",
          borderBottom: "1px solid rgba(30, 41, 59, 0.8)",
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(30, 41, 59, 0.2) 100%)",
        }}
      >
        <div style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="🔍 Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "1rem 1rem 1rem 3rem",
              background:
                "linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)",
              border: "1px solid rgba(51, 65, 85, 0.6)",
              borderRadius: "0.875rem",
              color: "#e2e8f0",
              fontSize: "0.875rem",
              fontFamily: "inherit",
              boxShadow:
                "inset 0 2px 4px rgba(0, 0, 0, 0.1), 0 1px 0 rgba(255, 255, 255, 0.05)",
              transition: "all 0.2s ease",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#3b82f6";
              e.currentTarget.style.boxShadow =
                "inset 0 2px 4px rgba(0, 0, 0, 0.1), 0 0 0 3px rgba(59, 130, 246, 0.1)";
              e.currentTarget.previousElementSibling.style.color = "#3b82f6";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "rgba(51, 65, 85, 0.6)";
              e.currentTarget.style.boxShadow =
                "inset 0 2px 4px rgba(0, 0, 0, 0.1), 0 1px 0 rgba(255, 255, 255, 0.05)";
              e.currentTarget.previousElementSibling.style.color = "#64748b";
            }}
          />
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          padding: "1.5rem 1.5rem",
          borderBottom: "1px solid rgba(30, 41, 59, 0.8)",
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.3) 100%)",
        }}
      >
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            onClick={() => setFilter("all")}
            style={{
              flex: 1,
              padding: "0.75rem 1rem",
              background:
                filter === "all"
                  ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                  : "linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)",
              color: filter === "all" ? "white" : "#94a3b8",
              border: `1px solid ${filter === "all" ? "#10b981" : "rgba(51, 65, 85, 0.6)"}`,
              borderRadius: "0.75rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: "600",
              fontFamily: "inherit",
              boxShadow:
                filter === "all"
                  ? "0 8px 20px rgba(16, 185, 129, 0.3), 0 4px 8px rgba(0, 0, 0, 0.1)"
                  : "0 2px 8px rgba(0, 0, 0, 0.1)",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              if (filter !== "all") {
                e.currentTarget.style.background =
                  "linear-gradient(135deg, rgba(52, 73, 94, 0.8) 0%, rgba(30, 41, 59, 0.9) 100%)";
                e.currentTarget.style.borderColor = "#64748b";
                e.currentTarget.style.color = "#e2e8f0";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow =
                  "0 6px 16px rgba(0, 0, 0, 0.15)";
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== "all") {
                e.currentTarget.style.background =
                  "linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)";
                e.currentTarget.style.borderColor = "rgba(51, 65, 85, 0.6)";
                e.currentTarget.style.color = "#94a3b8";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 2px 8px rgba(0, 0, 0, 0.1)";
              }
            }}
          >
            ✅ All ({history.length})
          </button>
          <button
            onClick={() => setFilter("favorites")}
            style={{
              flex: 1,
              padding: "0.75rem 1rem",
              background:
                filter === "favorites"
                  ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                  : "linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)",
              color: filter === "favorites" ? "white" : "#94a3b8",
              border: `1px solid ${filter === "favorites" ? "#f59e0b" : "rgba(51, 65, 85, 0.6)"}`,
              borderRadius: "0.75rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontFamily: "inherit",
              boxShadow:
                filter === "favorites"
                  ? "0 8px 20px rgba(245, 158, 11, 0.3), 0 4px 8px rgba(0, 0, 0, 0.1)"
                  : "0 2px 8px rgba(0, 0, 0, 0.1)",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              if (filter !== "favorites") {
                e.currentTarget.style.background =
                  "linear-gradient(135deg, rgba(52, 73, 94, 0.8) 0%, rgba(30, 41, 59, 0.9) 100%)";
                e.currentTarget.style.borderColor = "#64748b";
                e.currentTarget.style.color = "#e2e8f0";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow =
                  "0 6px 16px rgba(0, 0, 0, 0.15)";
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== "favorites") {
                e.currentTarget.style.background =
                  "linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)";
                e.currentTarget.style.borderColor = "rgba(51, 65, 85, 0.6)";
                e.currentTarget.style.color = "#94a3b8";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 2px 8px rgba(0, 0, 0, 0.1)";
              }
            }}
          >
            <StarIcon style={{ width: "0.875rem", height: "0.875rem" }} />
            {favoriteCount}
          </button>
          <button
            onClick={() => setFilter("recent")}
            style={{
              flex: 1,
              padding: "0.5rem 0.75rem",
              background: filter === "recent" ? "#3b82f6" : "transparent",
              color: filter === "recent" ? "white" : "#64748b",
              border: `1px solid ${filter === "recent" ? "#3b82f6" : "#334155"}`,
              borderRadius: "0.375rem",
              cursor: "pointer",
              fontSize: "0.75rem",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.375rem",
              fontFamily: "inherit",
            }}
          >
            <ClockIcon style={{ width: "0.875rem", height: "0.875rem" }} />
            {recentCount}
          </button>
        </div>
      </div>

      {/* History List */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0.5rem",
        }}
      >
        {filteredHistory.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "3rem 1.5rem",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            {searchQuery || filter !== "all" ? (
              <div>
                <p
                  style={{
                    margin: "0 0 0.5rem 0",
                    fontWeight: "500",
                    color: "#94a3b8",
                  }}
                >
                  No items match your search
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilter("all");
                  }}
                  style={{
                    marginTop: "1rem",
                    background: "transparent",
                    color: "#3b82f6",
                    border: "1px solid #3b82f6",
                    borderRadius: "0.375rem",
                    padding: "0.5rem 1rem",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    fontFamily: "inherit",
                  }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div>
                <p
                  style={{
                    margin: "0 0 0.5rem 0",
                    fontWeight: "500",
                    color: "#94a3b8",
                  }}
                >
                  No history yet
                </p>
                <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                  Generated content will appear here
                </span>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
          >
            {filteredHistory.map((item) => (
              <div
                key={item.id}
                onClick={() => onViewHistoryItem(item)}
                style={{
                  background:
                    viewingHistoryItemId === item.id
                      ? "linear-gradient(135deg, #1e40af 0%, #3730a3 100%)"
                      : "linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.9) 50%, rgba(30, 41, 59, 0.8) 100%)",
                  border:
                    viewingHistoryItemId === item.id
                      ? "2px solid #3b82f6"
                      : "1px solid rgba(51, 65, 85, 0.6)",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                  boxShadow:
                    viewingHistoryItemId === item.id
                      ? "0 20px 40px rgba(59, 130, 246, 0.4), 0 8px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
                      : "0 4px 16px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
                  transition:
                    "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                  position: "relative",
                  overflow: "hidden",
                  backdropFilter: "blur(8px)",
                  transform:
                    viewingHistoryItemId === item.id
                      ? "scale(1.02)"
                      : "scale(1)",
                }}
                onMouseEnter={(e) => {
                  if (viewingHistoryItemId !== item.id) {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(52, 73, 94, 0.95) 0%, rgba(30, 41, 59, 0.9) 50%, rgba(59, 130, 246, 0.1) 100%)";
                    e.currentTarget.style.borderColor = "#64748b";
                    e.currentTarget.style.transform =
                      "translateY(-4px) scale(1.02)";
                    e.currentTarget.style.boxShadow =
                      "0 16px 32px rgba(0, 0, 0, 0.2), 0 8px 16px rgba(59, 130, 246, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)";
                  } else {
                    e.currentTarget.style.transform =
                      "translateY(-2px) scale(1.03)";
                    e.currentTarget.style.boxShadow =
                      "0 24px 48px rgba(59, 130, 246, 0.5), 0 12px 24px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.15)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (viewingHistoryItemId !== item.id) {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.9) 50%, rgba(30, 41, 59, 0.8) 100%)";
                    e.currentTarget.style.borderColor = "rgba(51, 65, 85, 0.6)";
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 16px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)";
                  } else {
                    e.currentTarget.style.transform =
                      "translateY(0) scale(1.02)";
                    e.currentTarget.style.boxShadow =
                      "0 20px 40px rgba(59, 130, 246, 0.4), 0 8px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)";
                  }
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(1px) scale(0.98)";
                  e.currentTarget.style.transition = "all 0.1s ease";
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transition =
                    "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
                  if (viewingHistoryItemId !== item.id) {
                    e.currentTarget.style.transform =
                      "translateY(-4px) scale(1.02)";
                  } else {
                    e.currentTarget.style.transform =
                      "translateY(-2px) scale(1.03)";
                  }
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <TagIcon
                      style={{
                        width: "0.875rem",
                        height: "0.875rem",
                        color: "#64748b",
                      }}
                    />
                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: "500",
                        color: "#cbd5e1",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {CONTENT_TYPES.find((ct) => ct.value === item.contentType)
                        ?.label || item.contentType}
                    </span>
                  </div>
                  <div
                    style={{
                      background:
                        viewingHistoryItemId === item.id
                          ? "#2563eb"
                          : "#334155",
                      color:
                        viewingHistoryItemId === item.id ? "white" : "#94a3b8",
                      padding: "0.25rem 0.5rem",
                      borderRadius: "0.25rem",
                      fontSize: "0.625rem",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.platform}
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.875rem",
                      lineHeight: 1.4,
                      color:
                        viewingHistoryItemId === item.id
                          ? "#f1f5f9"
                          : "#e2e8f0",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {truncateText(item.userInput, 80)}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                      fontSize: "0.75rem",
                      color: "#64748b",
                    }}
                  >
                    <ClockIcon
                      style={{ width: "0.75rem", height: "0.75rem" }}
                    />
                    {formatTimestamp(item.timestamp)}
                  </div>

                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      style={{
                        background: item.isFavorite
                          ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                          : "rgba(148, 163, 184, 0.1)",
                        border: `1px solid ${item.isFavorite ? "#f59e0b" : "rgba(148, 163, 184, 0.2)"}`,
                        padding: "0.5rem",
                        borderRadius: "0.5rem",
                        cursor: "pointer",
                        color: item.isFavorite ? "white" : "#94a3b8",
                        boxShadow: item.isFavorite
                          ? "0 4px 12px rgba(245, 158, 11, 0.3)"
                          : "0 2px 4px rgba(0, 0, 0, 0.1)",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (item.isFavorite) {
                          e.currentTarget.style.background =
                            "linear-gradient(135deg, #d97706 0%, #b45309 100%)";
                          e.currentTarget.style.transform = "scale(1.05)";
                        } else {
                          e.currentTarget.style.background =
                            "rgba(148, 163, 184, 0.2)";
                          e.currentTarget.style.color = "#f59e0b";
                          e.currentTarget.style.borderColor = "#f59e0b";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (item.isFavorite) {
                          e.currentTarget.style.background =
                            "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)";
                          e.currentTarget.style.transform = "scale(1)";
                        } else {
                          e.currentTarget.style.background =
                            "rgba(148, 163, 184, 0.1)";
                          e.currentTarget.style.color = "#94a3b8";
                          e.currentTarget.style.borderColor =
                            "rgba(148, 163, 184, 0.2)";
                        }
                      }}
                    >
                      <StarIcon
                        style={{ width: "0.875rem", height: "0.875rem" }}
                      />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPinToCanvas(item);
                      }}
                      style={{
                        background:
                          "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        border: "1px solid #10b981",
                        padding: "0.5rem",
                        borderRadius: "0.5rem",
                        cursor: "pointer",
                        color: "white",
                        boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "linear-gradient(135deg, #059669 0%, #047857 100%)";
                        e.currentTarget.style.transform = "scale(1.05)";
                        e.currentTarget.style.boxShadow =
                          "0 6px 16px rgba(16, 185, 129, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "linear-gradient(135deg, #10b981 0%, #059669 100%)";
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(16, 185, 129, 0.3)";
                      }}
                    >
                      <PlusCircleIcon
                        style={{ width: "0.875rem", height: "0.875rem" }}
                      />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteHistoryItem(item.id);
                      }}
                      style={{
                        background: "rgba(239, 68, 68, 0.1)",
                        border: "1px solid rgba(239, 68, 68, 0.2)",
                        padding: "0.5rem",
                        borderRadius: "0.5rem",
                        cursor: "pointer",
                        color: "#ef4444",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)";
                        e.currentTarget.style.color = "white";
                        e.currentTarget.style.borderColor = "#dc2626";
                        e.currentTarget.style.transform = "scale(1.05)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(220, 38, 38, 0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(239, 68, 68, 0.1)";
                        e.currentTarget.style.color = "#ef4444";
                        e.currentTarget.style.borderColor =
                          "rgba(239, 68, 68, 0.2)";
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <TrashIcon
                        style={{ width: "0.875rem", height: "0.875rem" }}
                      />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {history.length > 0 && (
        <div style={{ padding: "1.5rem", borderTop: "1px solid #1e293b" }}>
          <button
            onClick={onClearAppHistory}
            style={{
              width: "100%",
              background: "transparent",
              color: "#ef4444",
              border: "1px solid #dc2626",
              borderRadius: "0.5rem",
              padding: "0.75rem 1rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#dc2626";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#ef4444";
            }}
          >
            <TrashIcon style={{ width: "1rem", height: "1rem" }} />
            Clear All History
          </button>
        </div>
      )}
    </div>
  );
};
