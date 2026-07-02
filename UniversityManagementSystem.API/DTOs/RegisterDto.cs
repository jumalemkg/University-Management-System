using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class RegisterDto
    {
        [Required, StringLength(50)] public string Username { get; set; } = string.Empty;
        [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
        [StringLength(20)] public string Role { get; set; } = "Student";
    }
}
