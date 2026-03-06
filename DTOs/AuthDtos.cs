namespace BlogAPI.DTOs;
public record RegisterDto(string Username, string Email, string Password);
public record LoginDto(string Email, string Password);
public record AuthResponseDto(string Token, int Id, string Username, string Email, string Role);
