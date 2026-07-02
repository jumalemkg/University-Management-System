using System.ComponentModel.DataAnnotations;

namespace UniversityManagementSystem.API.DTOs
{
    public class CreateExamResultDto
    {
        [Required] public int ExamId { get; set; }
        [Required] public int StudentId { get; set; }
        [Range(0, 1000)] public int MarksObtained { get; set; }
    }
}
