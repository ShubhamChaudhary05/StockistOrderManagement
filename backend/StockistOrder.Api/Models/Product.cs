namespace StockistOrder.Api.Models;

public class Product
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public decimal Rate { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
}
