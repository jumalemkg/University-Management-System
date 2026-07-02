using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateReportDto
    {
        [Required, StringLength(150)] public string Title { get; set; } = string.Empty;
        [StringLength(50)] public string? ReportType { get; set; }
        [Required] public int GeneratedBy { get; set; }
    }
}
