class Expense < ApplicationRecord
  belongs_to :category

  scope :active, -> { where(deleted_at: nil) }

  def soft_delete!
    transaction do
      update!(deleted_at: Time.current)
    end
  end
end
