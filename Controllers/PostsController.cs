using System.Security.Claims;
using BlogAPI.DTOs;
using BlogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BlogAPI.Controllers;
[ApiController][Route("api/posts")]
public class PostsController(PostService postService) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // Public
    [HttpGet]
    public async Task<IActionResult> GetPublished(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 9,
        [FromQuery] string? search = null, [FromQuery] string? category = null, [FromQuery] string? tag = null)
        => Ok(await postService.GetPublishedAsync(page, pageSize, search, category, tag));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var r = await postService.GetBySlugAsync(slug);
        return r is null ? NotFound() : Ok(r);
    }

    // Admin (requires auth)
    [HttpGet("admin/mine"), Authorize]
    public async Task<IActionResult> GetMine([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        => Ok(await postService.GetAllAdminAsync(page, pageSize, UserId));

    [HttpPost, Authorize]
    public async Task<IActionResult> Create(CreatePostDto dto)
        => Ok(await postService.CreateAsync(dto, UserId));

    [HttpPut("{id}"), Authorize]
    public async Task<IActionResult> Update(int id, UpdatePostDto dto)
    {
        var r = await postService.UpdateAsync(id, dto, UserId);
        return r is null ? NotFound() : Ok(r);
    }

    [HttpDelete("{id}"), Authorize]
    public async Task<IActionResult> Delete(int id)
        => await postService.DeleteAsync(id, UserId) ? NoContent() : NotFound();
}
