using BlogAPI.Data;
using BlogAPI.DTOs;
using BlogAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogAPI.Services;
public class CategoryService(AppDbContext db)
{
    public async Task<List<CategoryDto>> GetAllAsync()
    {
        var cats = await db.Categories.Include(c => c.Posts).ToListAsync();
        return cats.Select(c => new CategoryDto(c.Id, c.Name, c.Slug, c.Description, c.Posts.Count(p => p.Status == "published")))
                   .OrderBy(c => c.Name).ToList();
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
    {
        var slug = SlugService.Generate(dto.Name);
        var cat = new Category { Name = dto.Name, Slug = slug, Description = dto.Description };
        db.Categories.Add(cat);
        await db.SaveChangesAsync();
        return new CategoryDto(cat.Id, cat.Name, cat.Slug, cat.Description, 0);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var cat = await db.Categories.FindAsync(id);
        if (cat is null) return false;
        db.Categories.Remove(cat);
        await db.SaveChangesAsync();
        return true;
    }
}
