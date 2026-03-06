using BlogAPI.DTOs;
using BlogAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BlogAPI.Controllers;
[ApiController][Route("api/auth")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("register")] public async Task<IActionResult> Register(RegisterDto dto) { var r = await authService.RegisterAsync(dto); return r is null ? BadRequest(new { message = "Email already in use" }) : Ok(r); }
    [HttpPost("login")] public async Task<IActionResult> Login(LoginDto dto) { var r = await authService.LoginAsync(dto); return r is null ? Unauthorized(new { message = "Invalid credentials" }) : Ok(r); }
}
