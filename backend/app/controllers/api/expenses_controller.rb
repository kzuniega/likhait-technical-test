class Api::ExpensesController < ApplicationController
  def index
    expenses = Expense.active.prevent_future_date.includes(:category).order(date: :desc)

    if params[:year].present? && params[:month].present?
      year = params[:year].to_i
      month = params[:month].to_i

      start_date = Date.new(year, month, 1)
      end_date = start_date.end_of_month

      expenses = expenses.where(date: start_date.beginning_of_day..end_date.end_of_day)
    end

    render json: expenses.map { |expense| format_expense(expense) }
  end

  def create
    expense = Expense.new(expense_params)

    return render(
      json: { errors: expense.errors.full_messages },
      status: :unprocessable_entity
    ) unless expense.save

    render json: { message: 'Expense created successfully', expense: format_expense(expense)}, status: :created
  end

  def update
    expense = Expense.active.find(params[:id])
    return render(
      json: { errors: expense.errors.full_messages },
      status: :unprocessable_entity
    ) unless expense.update(expense_params)

    render json: { message: 'Expense updated successfully', expense: format_expense(expense)}
  end

  def destroy
    expense = Expense.active.find(params[:id])
    expense.soft_delete!
    head :no_content
  rescue ActiveRecord::RecordInvalid => e
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_entity
  end

  private

  def expense_params
    params.require(:expense).permit(:description, :amount, :category_id, :date)
  end

  def format_expense(expense)
    {
      id: expense.id,
      description: expense.description,
      amount: expense.amount.to_f,
      category: expense.category.name,
      date: expense.date.to_s,
      created_at: expense.created_at,
      updated_at: expense.updated_at
    }
  end
end
