using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class ExamResultsController : ControllerBase
    {
        private readonly IExamResultRepository _repo;

        public ExamResultsController(IExamResultRepository repo)
        {
            _repo = repo;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ExamResultDto>>> GetAll()
        {
            var results = await _repo.GetAllAsync();
            return Ok(results);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ExamResultDto>> GetById(int id)
        {
            var result = await _repo.GetByIdAsync(id);
            if (result is null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        public async Task<ActionResult<ExamResultDto>> Create(CreateExamResultDto dto)
        {
            var created = await _repo.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.ResultId }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateExamResultDto dto)
        {
            var updated = await _repo.UpdateAsync(id, dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _repo.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
