using System.ComponentModel.DataAnnotations;

namespace GroceryAppy.DTOs.Orders;

public class CreateOrderDto
{
    [Required]
    public string StoreId { get; set; } = string.Empty;

    [Required]
    [StringLength(250, MinimumLength = 5)]
    public string DeliveryAddress { get; set; } = string.Empty;

    [Required]
    [MinLength(1)]
    [MaxLength(50)]
    public List<CreateOrderItemDto> Items { get; set; } = [];
}

public class CreateOrderItemDto
{
    [Required]
    public string InventoryId { get; set; } = string.Empty;

    [Range(1, 100)]
    public int Quantity { get; set; }
}
