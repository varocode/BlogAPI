namespace BlogAPI.DTOs;

public record CreatePostDto(string Title, string Excerpt, string Content, string CoverImage, string Status, int? CategoryId, List<string> Tags);
public record UpdatePostDto(string Title, string Excerpt, string Content, string CoverImage, string Status, int? CategoryId, List<string> Tags);

public record PostSummaryDto(int Id, string Title, string Slug, string Excerpt, string CoverImage, string Status,
    int ReadMinutes, DateTime CreatedAt, DateTime? PublishedAt,
    string AuthorUsername, int AuthorId,
    string? CategoryName, string? CategorySlug,
    List<string> Tags, int CommentCount);

public record PostDetailDto(int Id, string Title, string Slug, string Excerpt, string Content, string CoverImage,
    string Status, int ReadMinutes, DateTime CreatedAt, DateTime UpdatedAt, DateTime? PublishedAt,
    string AuthorUsername, int AuthorId,
    string? CategoryName, string? CategorySlug,
    List<string> Tags, List<CommentDto> Comments);

public record PagedResult<T>(List<T> Items, int TotalCount, int Page, int PageSize, int TotalPages);
