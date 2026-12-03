using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockistOrder.Api.Data;
using StockistOrder.Api.DTOs;
using StockistOrder.Api.Models;

namespace StockistOrder.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class OrdersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<OrderResponse>>> GetAll()
    {
        var orders = await db.Orders
            .Include(x => x.Stockist)
            .Include(x => x.Details).ThenInclude(x => x.Product)
            .OrderByDescending(x => x.OrderDate).ThenByDescending(x => x.OrderId)
            .ToListAsync();
        return Ok(orders.Select(ToResponse).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderResponse>> GetById(int id)
    {
        var order = await db.Orders
            .Include(x => x.Stockist)
            .Include(x => x.Details).ThenInclude(x => x.Product)
            .SingleOrDefaultAsync(x => x.OrderId == id);
        if (order is null) return NotFound();
        return Ok(ToResponse(order));
    }

    [HttpPost]
    public async Task<ActionResult<OrderResponse>> Create(SaveOrderRequest request)
    {
        var validation = await ValidateRequest(request);
        if (validation is not null) return BadRequest(new { message = validation });

        var userIdText = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(userIdText, out var userId)) return Unauthorized();

        await using var transaction = await db.Database.BeginTransactionAsync();
        var order = new Order
        {
            OrderNumber = await GenerateOrderNumber(),
            OrderDate = request.OrderDate.Date,
            StockistId = request.StockistId,
            CreatedByUserId = userId,
            Remarks = request.Remarks?.Trim()
        };

        foreach (var line in request.Items)
        {
            var product = await db.Products.SingleAsync(p => p.ProductId == line.ProductId);
            order.Details.Add(new OrderDetail
            {
                ProductId = product.ProductId,
                Quantity = line.Quantity,
                Rate = product.Rate,
                Amount = decimal.Round(product.Rate * line.Quantity, 2)
            });
        }

        order.TotalAmount = order.Details.Sum(x => x.Amount);
        db.Orders.Add(order);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        await db.Entry(order).Reference(x => x.Stockist).LoadAsync();
        foreach (var detail in order.Details)
            await db.Entry(detail).Reference(x => x.Product).LoadAsync();

        return CreatedAtAction(nameof(GetById), new { id = order.OrderId }, ToResponse(order));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<OrderResponse>> Update(int id, SaveOrderRequest request)
    {
        var validation = await ValidateRequest(request);
        if (validation is not null) return BadRequest(new { message = validation });

        var order = await db.Orders
            .Include(x => x.Details)
            .SingleOrDefaultAsync(x => x.OrderId == id);
        if (order is null) return NotFound();

        await using var transaction = await db.Database.BeginTransactionAsync();
        order.StockistId = request.StockistId;
        order.OrderDate = request.OrderDate.Date;
        order.Remarks = request.Remarks?.Trim();
        db.OrderDetails.RemoveRange(order.Details);
        order.Details.Clear();

        foreach (var line in request.Items)
        {
            var product = await db.Products.SingleAsync(p => p.ProductId == line.ProductId);
            order.Details.Add(new OrderDetail
            {
                ProductId = product.ProductId,
                Quantity = line.Quantity,
                Rate = product.Rate,
                Amount = decimal.Round(product.Rate * line.Quantity, 2)
            });
        }

        order.TotalAmount = order.Details.Sum(x => x.Amount);
        order.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        await db.Entry(order).Reference(x => x.Stockist).LoadAsync();
        foreach (var detail in order.Details)
            await db.Entry(detail).Reference(x => x.Product).LoadAsync();

        return Ok(ToResponse(order));
    }

    private async Task<string?> ValidateRequest(SaveOrderRequest request)
    {
        if (request.OrderDate == default) return "Order date is required.";
        if (!await db.Stockists.AnyAsync(x => x.StockistId == request.StockistId && x.IsActive))
            return "Selected stockist does not exist or is inactive.";
        if (request.Items is null || request.Items.Count == 0)
            return "At least one product is required.";
        if (request.Items.Any(x => x.Quantity <= 0 || x.ProductId <= 0))
            return "Each item must have a valid product and quantity.";
        var ids = request.Items.Select(x => x.ProductId).Distinct().ToList();
        var count = await db.Products.CountAsync(x => ids.Contains(x.ProductId) && x.IsActive);
        if (count != ids.Count) return "One or more products do not exist or are inactive.";
        return null;
    }

    private async Task<string> GenerateOrderNumber()
    {
        var next = (await db.Orders.MaxAsync(x => (int?)x.OrderId) ?? 0) + 1;
        return $"ORD{next:00000}";
    }

    private static OrderResponse ToResponse(Order order) =>
        new(order.OrderId, order.OrderNumber, order.OrderDate,
            order.StockistId, order.Stockist?.StockistName ?? "",
            order.TotalAmount, order.Remarks,
            order.Details.Select(d => new OrderLineResponse(
                d.OrderDetailId, d.ProductId, d.Product?.ProductName ?? "",
                d.Quantity, d.Rate, d.Amount)).ToList());
}
