using System.Security.Claims;
using BlogAPI.DTOs;
using BlogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BlogAPI.Controllers;
[ApiController][Route("api/comments")][Authorize]
public class CommentsController(CommentService commentService) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpPost] public async Task<IActionResult> Create(CreateCommentDto dto) => Ok(await commentService.CreateAsync(dto, UserId));
    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id) => await commentService.DeleteAsync(id, UserId) ? NoContent() : NotFound();
}
