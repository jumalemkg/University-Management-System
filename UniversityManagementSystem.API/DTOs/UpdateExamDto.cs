using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class UpdateExamDto
    {
        [Required] public int CourseId { get; set; }
        [Required, StringLength(50)] public string ExamName { get; set; } = string.Empty;
        public DateTime? ExamDate { get; set; }
        [Range(0, 1000)] public int TotalMarks { get; set; }
    }
}
