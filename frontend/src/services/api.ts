/**
 * API service for communicating with the backend
 */

import {
  Category,
  CategoryFormData,
  Expense,
  ExpenseFormData,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const body: { errors?: string[]; error?: string } = await response.json();

    if (body.errors?.length) return body.errors.join(" ");
    if (body.error) return body.error;
  } catch {
    // Use the fallback when the response does not contain JSON error details.
  }

  return fallback;
}

/**
 * Fetch all expenses
 */
export async function fetchExpenses(): Promise<Expense[]> {
  const response = await fetch(`${API_BASE_URL}/expenses`);
  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }
  return response.json();
}

/**
 * Fetch expenses for a specific year and month
 */
export async function getExpenses(
  year: number,
  month: number,
): Promise<Expense[]> {
  const response = await fetch(
    `${API_BASE_URL}/expenses?year=${year}&month=${month}`,
  );
  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }
  return response.json();
}

/**
 * Fetch all categories
 */
export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories`);
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to fetch categories"));
  }
  return response.json();
}

/**
 * Create a new category
 */
export async function createCategory(data: CategoryFormData): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ category: data }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to create category"));
  }

  const result: { category: Category } = await response.json();
  return result.category;
}

/**
 * Update an existing category
 */
export async function updateCategory(
  id: number,
  data: CategoryFormData,
): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ category: data }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to update category"));
  }

  const result: { category: Category } = await response.json();
  return result.category;
}

/**
 * Delete a category and its linked expenses
 */
export async function deleteCategory(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to delete category"));
  }
}

/**
 * Create a new expense
 */
export async function createExpense(data: ExpenseFormData): Promise<Expense> {
  // Convert category name to category_id
  const categories = await fetchCategories();
  const category = categories.find((c) => c.name === data.category);

  const expenseData = {
    description: data.description,
    amount: data.amount,
    category_id: category?.id,
    date: data.date,
  };

  const response = await fetch(`${API_BASE_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expense: expenseData }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to create expense"));
  }

  return response.json();
}

/**
 * Update an existing expense
 */
export async function updateExpense(
  id: number,
  data: Partial<ExpenseFormData>,
): Promise<Expense> {
  const categories = await fetchCategories();
  const category = categories.find((item) => item.name === data.category);

  if (!category) {
    throw new Error("Selected category could not be found");
  }

  const expenseData = {
    ...data,
    category_id: category.id,
  };
  delete expenseData.category;

  const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expense: expenseData }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to update expense"));
  }

  return response.json();
}

/**
 * Delete an expense
 */
export async function deleteExpense(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete expense");
  }
}
