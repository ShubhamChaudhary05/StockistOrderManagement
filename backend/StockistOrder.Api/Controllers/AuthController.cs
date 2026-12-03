using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockistOrder.Api.Data;
using StockistOrder.Api.DTOs;
using StockistOrder.Api.Models;
using StockistOrder.Api.Services;

namespace StockistOrder.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(
    AppDbContext db,
    IPasswordHasher<User> hasher,
    JwtService jwtService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        var user = await db.Users.SingleOrDefaultAsync(x => x.Username == request.Username);
        if (user is null || !user.IsActive)
            return Unauthorized(new { message = "Invalid username or password." });

        var result = hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
            return Unauthorized(new { message = "Invalid username or password." });

        var (token, expires) = jwtService.CreateToken(user);
        return Ok(new LoginResponse(token, user.Username, expires));
    }
}
