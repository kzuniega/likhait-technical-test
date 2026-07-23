import React, { useEffect, useState } from "react";
import { Category, CategoryFormData } from "../types";
import { createCategory, fetchCategories } from "../services/api";
import { CategoryForm } from "../components/CategoryForm";
import { CategoryTable } from "../components/CategoryTable";
import { Button, Modal, Toast, useToast } from "../vibes";
import { COLORS } from "../constants/colors";

const CategoryPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toast, showToast, dismissToast } = useToast();

  const loadCategories = async () => {
    try {
      setLoading(true);
      setLoadError("");
      setCategories(await fetchCategories());
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      const message =
        error instanceof Error ? error.message : "Failed to load categories";
      setLoadError(`${message}. Please try again.`);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const handleCreate = async (data: CategoryFormData) => {
    try {
      await createCategory(data);
      setIsCreateModalOpen(false);
      await loadCategories();
      showToast("Category created successfully");
    } catch (error) {
      console.error("Failed to create category:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to create category",
        "error",
      );
      throw error;
    }
  };

  return (
    <div
      style={{
        padding: "48px 64px",
        minHeight: "100vh",
        background: COLORS.secondary.s01,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "24px",
        }}
      >
        <h1
          style={{
            fontSize: "40px",
            fontWeight: 700,
            color: COLORS.secondary.s10,
            margin: 0,
          }}
        >
          Categories
        </h1>
        <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
          Add Category
        </Button>
      </div>

      <div style={{ marginTop: "32px" }}>
        {loading ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "48px",
              fontSize: "18px",
              color: COLORS.secondary.s08,
            }}
          >
            Loading...
          </div>
        ) : loadError ? (
          <div style={{ color: COLORS.danger }}>
            <p>{loadError}</p>
            <Button variant="secondary" onClick={() => void loadCategories()}>
              Retry
            </Button>
          </div>
        ) : (
          <CategoryTable
            categories={categories}
            onCategoryUpdated={loadCategories}
            onToast={showToast}
          />
        )}
      </div>

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Category"
      >
        <CategoryForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
};

export default CategoryPage;
