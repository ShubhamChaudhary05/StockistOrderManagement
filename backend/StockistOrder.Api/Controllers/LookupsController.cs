using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockistOrder.Api.Data;
using StockistOrder.Api.DTOs;

namespace StockistOrder.Api.Controllers;

[ApiController]
[Authorize]
[Route("api")]
public class LookupsController(AppDbContext db) : ControllerBase
{
    [HttpGet("stockists")]
    public async Task<ActionResult<List<LookupItem>>> Stockists() =>
        await db.Stockists.Where(x => x.IsActive)
            .OrderBy(x => x.StockistName)
            .Select(x => new LookupItem(x.StockistId, x.StockistName))
            .ToListAsync();

    [HttpGet("products")]
    public async Task<ActionResult<List<LookupItem>>> Products() =>
        await db.Products.Where(x => x.IsActive)
            .OrderBy(x => x.ProductName)
            .Select(x => new LookupItem(x.ProductId, x.ProductName, x.Rate))
            .ToListAsync();
}
