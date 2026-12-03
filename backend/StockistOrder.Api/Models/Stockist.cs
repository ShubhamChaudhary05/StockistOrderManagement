namespace StockistOrder.Api.Models;

public class Stockist
{
    public int StockistId { get; set; }
    public string StockistName { get; set; } = "";
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
