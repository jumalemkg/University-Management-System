namespace UniversityManagementSystem.API.DTOs
{
    public class ExamResultDto
    {
        public int ResultId { get; set; }
        public int ExamId { get; set; }
        public string? ExamName { get; set; }
        public int StudentId { get; set; }
        public string? StudentName { get; set; }
        public int MarksObtained { get; set; }
        public int TotalMarks { get; set; }
    }
}
