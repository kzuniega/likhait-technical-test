import React, { useEffect, useState } from "react";
import { Category, CategoryFormData } from "../types";
import { deleteCategory, updateCategory } from "../services/api";
import { COLORS } from "../constants/colors";
import { Button, Modal, Pagination } from "../vibes";
import type { ToastVariant } from "../vibes";
import { CategoryForm } from "./CategoryForm";

interface CategoryTableProps {
  categories: Category[];
  onCategoryUpdated: () => Promise<void>;
  onToast: (message: string, variant?: ToastVariant) => void;
}

const ITEMS_PER_PAGE = 10;

export function CategoryTable({
  categories,
  onCategoryUpdated,
  onToast,
}: CategoryTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const totalPages = Math.ceil(categories.length / ITEMS_PER_PAGE);
  const currentCategories = categories.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleUpdate = async (data: CategoryFormData) => {
    if (!editingCategory) return;

    try {
      await updateCategory(editingCategory.id, data);
      setEditingCategory(null);
      await onCategoryUpdated();
      onToast("Category updated successfully");
    } catch (error) {
      console.error("Failed to update category:", error);
      onToast(
        error instanceof Error ? error.message : "Failed to update category",
        "error",
      );
      throw error;
    }
  };

  const confirmDelete = async () => {
    if (!deletingCategory) return;

    try {
      await deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      await onCategoryUpdated();
      onToast("Category deleted successfully");
    } catch (error) {
      console.error("Failed to delete category:", error);
      onToast(
        error instanceof Error ? error.message : "Failed to delete category",
        "error",
      );
    }
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: COLORS.background.main,
    borderRadius: "0.5rem",
    overflow: "hidden",
    border: `1px solid ${COLORS.border}`,
  };

  const cellStyle: React.CSSProperties = {
    padding: "0.75rem",
    borderBottom: `1px solid ${COLORS.border}`,
    color: COLORS.text.primary,
  };

  if (categories.length === 0) {
    return (
      <div style={tableStyle}>
        <div style={{ padding: "2rem", textAlign: "center", color: COLORS.text.secondary }}>
          No categories found. Add your first category to get started!
        </div>
      </div>
    );
  }

  return (
    <>
      <table style={tableStyle}>
        <thead style={{ backgroundColor: COLORS.background.card }}>
          <tr>
            <th
              style={{
                ...cellStyle,
                fontWeight: 600,
                borderBottom: `2px solid ${COLORS.border}`,
              }}
            >
              Category
            </th>
            <th
              style={{
                ...cellStyle,
                fontWeight: 600,
                borderBottom: `2px solid ${COLORS.border}`,
                textAlign: "center",
              }}
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {currentCategories.map((category) => (
            <tr key={category.id}>
              <td style={{ ...cellStyle, fontWeight: 600 }}>{category.name}</td>
              <td style={{ ...cellStyle, textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem" }}>
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => setEditingCategory(category)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => setDeletingCategory(category)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={Boolean(editingCategory)}
        onClose={() => setEditingCategory(null)}
        title="Edit Category"
      >
        {editingCategory && (
          <CategoryForm
            initialData={{ name: editingCategory.name }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingCategory(null)}
            submitLabel="Update Category"
          />
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Delete Category"
      >
        <div style={{ padding: "1rem 0" }}>
          <p style={{ marginBottom: "1rem", color: COLORS.text.primary }}>
            Are you sure you want to delete this category?
          </p>
          {deletingCategory && (
            <p style={{ marginBottom: "1rem", color: COLORS.text.secondary }}>
              <strong>{deletingCategory.name}</strong> and every expense assigned
              to it will be permanently deleted. This cannot be undone.
            </p>
          )}
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setDeletingCategory(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
