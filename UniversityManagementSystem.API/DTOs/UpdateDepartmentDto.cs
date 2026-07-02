using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateDepartmentDto
    {
        [Required, StringLength(100)] public string DepartmentName { get; set; } = string.Empty;
    }
}
