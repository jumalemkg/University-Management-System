using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;
using UniversityManagementSystem.API.Services.Interfaces;

namespace UniversityManagementSystem.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly IUserRepository _repo;
        private readonly IPasswordService _password;

        public UsersController(IUserRepository repo, IPasswordService password)
        {
            _repo = repo;
            _password = password;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
        {
            var users = await _repo.GetAllAsync();
            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UserDto>> GetById(int id)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user is null) return NotFound();
            return Ok(user);
        }

        [HttpPost]
        public async Task<ActionResult<UserDto>> Create(CreateUserDto dto)
        {
            if (await _repo.UsernameExistsAsync(dto.Username))
                return Conflict(new { message = "Username already exists." });

            var hash = _password.HashPassword(dto.Password);
            var created = await _repo.CreateAsync(dto.Username, hash, dto.Role);
            return CreatedAtAction(nameof(GetById), new { id = created.UserId }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateUserDto dto)
        {
            string? hash = string.IsNullOrWhiteSpace(dto.Password)
                ? null
                : _password.HashPassword(dto.Password);

            var updated = await _repo.UpdateAsync(id, dto.Username, dto.Role, hash);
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
