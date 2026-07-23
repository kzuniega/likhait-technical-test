class Category < ApplicationRecord
  has_many :expenses, dependent: :destroy
  validates :name,
            presence: { message: "Category name can't be blank" },
            uniqueness: {
              conditions: -> { where(deleted_at: nil) },
              message: "Category already exists"
            }

  scope :active, -> { where(deleted_at: nil) }

  def soft_delete!
    transaction do
      update!(deleted_at: Time.current)
      expenses.update_all(deleted_at: Time.current)
    end
  end
end
