namespace GroceryAppy.DTOs.Dashboard;

public class DashboardResponseDto
{
    public long TotalUsers { get; set; }
    public long TotalStores { get; set; }
    public long TotalProducts { get; set; }
    public long TotalInventoryItems { get; set; }
    public long ActiveStores { get; set; }
    public long LowStockItems { get; set; }
    public long OutOfStockItems { get; set; }
    public decimal InventoryValue { get; set; }
}
