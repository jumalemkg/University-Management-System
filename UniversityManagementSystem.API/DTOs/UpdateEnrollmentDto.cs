using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateEnrollmentDto
    {
        [Required] public int StudentId { get; set; }
        [Required] public int CourseId { get; set; }
        [StringLength(5)] public string? Grade { get; set; }
    }
}
