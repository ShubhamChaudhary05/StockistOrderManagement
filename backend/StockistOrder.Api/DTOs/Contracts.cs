using System.ComponentModel.DataAnnotations;

namespace StockistOrder.Api.DTOs;

public record LoginRequest(
    [Required] string Username,
    [Required] string Password);

public record LoginResponse(string Token, string Username, DateTime ExpiresAt);

public record OrderLineRequest(
    [Range(1, int.MaxValue)] int ProductId,
    [Range(1, int.MaxValue)] int Quantity);

public record SaveOrderRequest(
    [Range(1, int.MaxValue)] int StockistId,
    DateTime OrderDate,
    string? Remarks,
    [Required, MinLength(1)] List<OrderLineRequest> Items);

public record OrderLineResponse(
    int OrderDetailId, int ProductId, string ProductName,
    int Quantity, decimal Rate, decimal Amount);

public record OrderResponse(
    int OrderId, string OrderNumber, DateTime OrderDate,
    int StockistId, string StockistName, decimal TotalAmount,
    string? Remarks, List<OrderLineResponse> Items);

public record LookupItem(int Id, string Name, decimal? Rate = null);
