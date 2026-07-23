class AddDeletedAtColumnOnExpenses < ActiveRecord::Migration[7.2]
  def change
    add_column :expenses, :deleted_at, :datetime
    add_index :expenses, :deleted_at
  end
end
