using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateCourseDto
    {
        [Required, StringLength(150)] public string CourseTitle { get; set; } = string.Empty;
        [Range(0, 50)] public int CreditHours { get; set; }
        [Required] public int DepartmentId { get; set; }
    }
}
