class Expense < ApplicationRecord
  belongs_to :category

  validate :date_in_future

  scope :active, -> { where(deleted_at: nil) }

  scope :prevent_future_date , -> { where(date: ..Date.current) }

  def soft_delete!
    transaction do
      update!(deleted_at: Time.current)
    end
  end

  private

  def date_in_future
    errors.add(:date, "cannot be a future date") if date.present? && date > Date.current
  end
end
