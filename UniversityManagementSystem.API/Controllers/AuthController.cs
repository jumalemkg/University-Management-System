using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;
using UniversityManagementSystem.API.Services.Interfaces;

namespace UniversityManagementSystem.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _users;
        private readonly IPasswordService _password;
        private readonly IJwtService _jwt;

        public AuthController(IUserRepository users, IPasswordService password, IJwtService jwt)
        {
            _users = users;
            _password = password;
            _jwt = jwt;
        }

        // POST: api/Auth/Login
        [HttpPost("Login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
        {
            var user = await _users.GetByUsernameAsync(dto.Username);

            if (user is null || !_password.VerifyPassword(dto.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid username or password." });

            var token = _jwt.GenerateToken(user.UserId, user.Username, user.Role);

            return Ok(new AuthResponseDto
            {
                Token = token,
                Username = user.Username,
                Role = user.Role
            });
        }

        // POST: api/Auth/Register
        [HttpPost("Register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            if (await _users.UsernameExistsAsync(dto.Username))
                return BadRequest(new { message = "Username already exists." });

            var hash = _password.HashPassword(dto.Password);
            var role = string.IsNullOrWhiteSpace(dto.Role) ? "Student" : dto.Role;
            var created = await _users.CreateAsync(dto.Username, hash, role);

            return Ok(new { message = "User registered successfully.", user = created });
        }
    }
}
