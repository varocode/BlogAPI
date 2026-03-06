namespace BlogAPI.DTOs;
public record CreateCategoryDto(string Name, string Description);
public record CategoryDto(int Id, string Name, string Slug, string Description, int PostCount);
