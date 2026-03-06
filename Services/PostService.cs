using BlogAPI.Data;
using BlogAPI.DTOs;
using BlogAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogAPI.Services;
public class PostService(AppDbContext db)
{
    private static CommentDto MapComment(Comment c) =>
        new(c.Id, c.Content, c.CreatedAt, c.Author.Username, c.AuthorId, c.ParentId,
            c.Replies.Select(MapComment).ToList());

    private static PostSummaryDto MapSummary(Post p) =>
        new(p.Id, p.Title, p.Slug, p.Excerpt, p.CoverImage, p.Status, p.ReadMinutes,
            p.CreatedAt, p.PublishedAt, p.Author.Username, p.AuthorId,
            p.Category?.Name, p.Category?.Slug,
            p.PostTags.Select(pt => pt.Tag.Name).ToList(),
            p.Comments.Count);

    private IQueryable<Post> BaseQuery() =>
        db.Posts
            .Include(p => p.Author)
            .Include(p => p.Category)
            .Include(p => p.PostTags).ThenInclude(pt => pt.Tag)
            .Include(p => p.Comments);

    public async Task<PagedResult<PostSummaryDto>> GetPublishedAsync(int page, int pageSize, string? search, string? categorySlug, string? tag)
    {
        var query = BaseQuery().Where(p => p.Status == "published");

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(p => p.Title.ToLower().Contains(s) || p.Excerpt.ToLower().Contains(s) || p.Content.ToLower().Contains(s));
        }
        if (!string.IsNullOrWhiteSpace(categorySlug))
            query = query.Where(p => p.Category != null && p.Category.Slug == categorySlug);
        if (!string.IsNullOrWhiteSpace(tag))
            query = query.Where(p => p.PostTags.Any(pt => pt.Tag.Slug == tag));

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(p => p.PublishedAt).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return new PagedResult<PostSummaryDto>(items.Select(MapSummary).ToList(), total, page, pageSize, (int)Math.Ceiling((double)total / pageSize));
    }

    public async Task<PagedResult<PostSummaryDto>> GetAllAdminAsync(int page, int pageSize, int authorId)
    {
        var query = BaseQuery().Where(p => p.AuthorId == authorId);
        var total = await query.CountAsync();
        var items = await query.OrderByDescending(p => p.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return new PagedResult<PostSummaryDto>(items.Select(MapSummary).ToList(), total, page, pageSize, (int)Math.Ceiling((double)total / pageSize));
    }

    public async Task<PostDetailDto?> GetBySlugAsync(string slug)
    {
        var p = await db.Posts
            .Include(p => p.Author).Include(p => p.Category)
            .Include(p => p.PostTags).ThenInclude(pt => pt.Tag)
            .Include(p => p.Comments.Where(c => c.ParentId == null))
                .ThenInclude(c => c.Author)
            .Include(p => p.Comments.Where(c => c.ParentId == null))
                .ThenInclude(c => c.Replies).ThenInclude(r => r.Author)
            .FirstOrDefaultAsync(p => p.Slug == slug);
        if (p is null) return null;
        return new PostDetailDto(p.Id, p.Title, p.Slug, p.Excerpt, p.Content, p.CoverImage,
            p.Status, p.ReadMinutes, p.CreatedAt, p.UpdatedAt, p.PublishedAt,
            p.Author.Username, p.AuthorId, p.Category?.Name, p.Category?.Slug,
            p.PostTags.Select(pt => pt.Tag.Name).ToList(),
            p.Comments.Select(MapComment).ToList());
    }

    public async Task<PostDetailDto?> GetByIdAsync(int id)
    {
        var p = await db.Posts
            .Include(p => p.Author).Include(p => p.Category)
            .Include(p => p.PostTags).ThenInclude(pt => pt.Tag)
            .Include(p => p.Comments).ThenInclude(c => c.Author)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (p is null) return null;
        return new PostDetailDto(p.Id, p.Title, p.Slug, p.Excerpt, p.Content, p.CoverImage,
            p.Status, p.ReadMinutes, p.CreatedAt, p.UpdatedAt, p.PublishedAt,
            p.Author.Username, p.AuthorId, p.Category?.Name, p.Category?.Slug,
            p.PostTags.Select(pt => pt.Tag.Name).ToList(), []);
    }

    public async Task<PostDetailDto> CreateAsync(CreatePostDto dto, int authorId)
    {
        var slug = await EnsureUniqueSlug(SlugService.Generate(dto.Title));
        var post = new Post
        {
            Title = dto.Title, Slug = slug, Excerpt = dto.Excerpt, Content = dto.Content,
            CoverImage = dto.CoverImage, Status = dto.Status, AuthorId = authorId,
            CategoryId = dto.CategoryId,
            ReadMinutes = Math.Max(1, dto.Content.Split(' ').Length / 200),
            PublishedAt = dto.Status == "published" ? DateTime.UtcNow : null,
        };
        db.Posts.Add(post);
        await db.SaveChangesAsync();
        await SyncTagsAsync(post.Id, dto.Tags);
        return (await GetByIdAsync(post.Id))!;
    }

    public async Task<PostDetailDto?> UpdateAsync(int id, UpdatePostDto dto, int authorId)
    {
        var post = await db.Posts.Include(p => p.PostTags).FirstOrDefaultAsync(p => p.Id == id && p.AuthorId == authorId);
        if (post is null) return null;
        var wasPublished = post.Status == "published";
        post.Title = dto.Title; post.Excerpt = dto.Excerpt; post.Content = dto.Content;
        post.CoverImage = dto.CoverImage; post.Status = dto.Status;
        post.CategoryId = dto.CategoryId; post.UpdatedAt = DateTime.UtcNow;
        post.ReadMinutes = Math.Max(1, dto.Content.Split(' ').Length / 200);
        if (!wasPublished && dto.Status == "published") post.PublishedAt = DateTime.UtcNow;
        db.PostTags.RemoveRange(post.PostTags);
        await db.SaveChangesAsync();
        await SyncTagsAsync(post.Id, dto.Tags);
        return (await GetByIdAsync(post.Id))!;
    }

    public async Task<bool> DeleteAsync(int id, int authorId)
    {
        var post = await db.Posts.FirstOrDefaultAsync(p => p.Id == id && p.AuthorId == authorId);
        if (post is null) return false;
        db.Posts.Remove(post);
        await db.SaveChangesAsync();
        return true;
    }

    private async Task SyncTagsAsync(int postId, List<string> tagNames)
    {
        foreach (var name in tagNames.Where(t => !string.IsNullOrWhiteSpace(t)).Distinct())
        {
            var slug = SlugService.Generate(name);
            var tag = await db.Tags.FirstOrDefaultAsync(t => t.Slug == slug)
                      ?? new Tag { Name = name, Slug = slug };
            if (tag.Id == 0) { db.Tags.Add(tag); await db.SaveChangesAsync(); }
            if (!await db.PostTags.AnyAsync(pt => pt.PostId == postId && pt.TagId == tag.Id))
                db.PostTags.Add(new PostTag { PostId = postId, TagId = tag.Id });
        }
        await db.SaveChangesAsync();
    }

    private async Task<string> EnsureUniqueSlug(string slug)
    {
        var original = slug; var count = 1;
        while (await db.Posts.AnyAsync(p => p.Slug == slug))
            slug = $"{original}-{count++}";
        return slug;
    }
}
