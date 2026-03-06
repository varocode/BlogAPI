using BlogAPI.DTOs;
using BlogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BlogAPI.Controllers;
[ApiController][Route("api/categories")]
public class CategoriesController(CategoryService categoryService) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await categoryService.GetAllAsync());
    [HttpPost, Authorize] public async Task<IActionResult> Create(CreateCategoryDto dto) => Ok(await categoryService.CreateAsync(dto));
    [HttpDelete("{id}"), Authorize] public async Task<IActionResult> Delete(int id) => await categoryService.DeleteAsync(id) ? NoContent() : NotFound();
}
