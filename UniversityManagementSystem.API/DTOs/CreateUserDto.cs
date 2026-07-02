using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class CreateUserDto
    {
        [Required, StringLength(50)] public string Username { get; set; } = string.Empty;
        [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
        [Required, StringLength(20)] public string Role { get; set; } = "Student";
    }
}
