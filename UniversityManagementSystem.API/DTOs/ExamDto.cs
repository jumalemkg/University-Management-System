namespace UniversityManagementSystem.API.DTOs
{
    public class ExamDto
    {
        public int ExamId { get; set; }
        public int CourseId { get; set; }
        public string? CourseTitle { get; set; }
        public string ExamName { get; set; } = string.Empty;
        public DateTime? ExamDate { get; set; }
        public int TotalMarks { get; set; }
    }
}
