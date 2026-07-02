using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateStudentDto
    {
        [Required, StringLength(150)] public string FullName { get; set; } = string.Empty;
        [EmailAddress, StringLength(150)] public string? Email { get; set; }
        [Required] public int DepartmentId { get; set; }
    }
}
