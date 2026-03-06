using BlogAPI.Data;
using BlogAPI.DTOs;
using BlogAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogAPI.Services;
public class CommentService(AppDbContext db)
{
    public async Task<CommentDto> CreateAsync(CreateCommentDto dto, int authorId)
    {
        var comment = new Comment { Content = dto.Content, PostId = dto.PostId, AuthorId = authorId, ParentId = dto.ParentId };
        db.Comments.Add(comment);
        await db.SaveChangesAsync();
        await db.Entry(comment).Reference(c => c.Author).LoadAsync();
        return new CommentDto(comment.Id, comment.Content, comment.CreatedAt, comment.Author.Username, comment.AuthorId, comment.ParentId, []);
    }

    public async Task<bool> DeleteAsync(int id, int authorId)
    {
        var comment = await db.Comments.FirstOrDefaultAsync(c => c.Id == id && c.AuthorId == authorId);
        if (comment is null) return false;
        db.Comments.Remove(comment);
        await db.SaveChangesAsync();
        return true;
    }
}
