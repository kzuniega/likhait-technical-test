require 'rails_helper'

RSpec.describe "Api::Categories", type: :request do
  let!(:food) { Category.create!(name: "Food") }
  let!(:transport) { Category.create!(name: "Transport") }
  let!(:supplies) { Category.create!(name: "Supplies") }

  describe "GET /api/categories" do
    it "returns all categories" do
      get "/api/categories"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
      expect(json.map { |c| c["name"] }).to include("Food", "Transport", "Supplies")
    end

    it "returns categories in alphabetical order" do
      get "/api/categories"

      json = JSON.parse(response.body)
      expect(json.map { |c| c["name"] }).to eq([ "Food", "Supplies", "Transport" ])
    end
  end

  describe "POST /api/categories" do
    it "creates a category" do
      expect {
        post "/api/categories", params: { category: { name: "Utilities" } }, as: :json
      }.to change(Category, :count).by(1)

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Category created successfully")
      expect(json.dig("category", "name")).to eq("Utilities")
    end
  end

  describe "PUT /api/categories/:id" do
    it "updates a category" do
      put "/api/categories/#{food.id}", params: { category: { name: "Groceries" } }, as: :json

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Category updated successfully")
      expect(json.dig("category", "name")).to eq("Groceries")
      expect(food.reload.name).to eq("Groceries")
    end
  end

  describe "DELETE /api/categories/:id" do
    it "deletes the category and its linked expenses" do
      expense = Expense.create!(
        description: "Lunch",
        amount: 100,
        category: food,
        date: Date.current,
      )

      delete "/api/categories/#{food.id}"

      expect(response).to have_http_status(:no_content)
      expect(Category.exists?(food.id)).to be(false)
      expect(Expense.exists?(expense.id)).to be(false)
    end
  end
end
