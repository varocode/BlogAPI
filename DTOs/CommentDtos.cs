namespace BlogAPI.DTOs;
public record CreateCommentDto(string Content, int PostId, int? ParentId);
public record CommentDto(int Id, string Content, DateTime CreatedAt, string AuthorUsername, int AuthorId, int? ParentId, List<CommentDto> Replies);
