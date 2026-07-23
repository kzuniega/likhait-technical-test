class Api::CategoriesController < ApplicationController
  def index
    categories = Category.active.order(updated_at: :desc)
    render json: categories
  end

  def create
    category = Category.new(category_params)
    
    return render(
      json: { errors: category.errors[:name] },
      status: :unprocessable_entity
    ) unless category.save

    render json: { message: 'Category created successfully', category: category }, status: :created
  end

  def update
    category = Category.active.find(params[:id])

    return render(
      json: { errors: category.errors[:name] },
      status: :unprocessable_entity
      ) unless category.update(category_params)

    render json: { message: 'Category updated successfully', category: category }
  end

  def destroy
    category = Category.active.find(params[:id])

    category.soft_delete!

    head :no_content
  rescue ActiveRecord::RecordInvalid => e
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_entity
  end

  private

  def category_params
    params.require(:category).permit(:name)
  end
end
